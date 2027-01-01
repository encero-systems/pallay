#!/usr/bin/env python3
"""Development-only adversarial checks against the unchanged Incan diagram binary.

The corpus is exported by Incan tests. This script does not implement layout or
author diagrams. It retains failed probes and reports them instead of repairing
their composition. Requires fonttools, like diagram-lab-qa.py.
"""
import argparse
import collections
import hashlib
import html
import itertools
import json
import os
from pathlib import Path
import re
import shlex
import statistics
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen


LAB = Path(__file__).resolve().parents[1] / 'examples/diagram-lab'
NS = {'s': 'http://www.w3.org/2000/svg'}
ET.register_namespace('', NS['s'])
FONT_SPEC = {
    'name': ('SourceSans3-Semibold.ttf', 14),
    'note': ('SourceSans3-Regular.ttf', 14),
    'sub': ('SourceCodePro-Regular.ttf', 11),
    'label': ('SourceCodePro-Regular.ttf', 11),
    'legend': ('SourceCodePro-Regular.ttf', 11),
    'tag': ('SourceCodePro-Regular.ttf', 10),
}
FONTS = {name: (TTFont(LAB.parents[1]/'assets/fonts'/file), size) for name, (file, size) in FONT_SPEC.items()}


def box(element):
    return tuple(float(element.attrib.get(k, 0)) for k in ('x', 'y', 'width', 'height'))


def overlaps(a, b):
    x, y, w, h = a
    xx, yy, ww, hh = b
    return x < xx+ww and x+w > xx and y < yy+hh and y+h > yy


def contains(outer, inner):
    x, y, w, h = outer
    xx, yy, ww, hh = inner
    return x <= xx and y <= yy and xx+ww <= x+w and yy+hh <= y+h


def text_box(element):
    font, size = FONTS[element.attrib.get('class', 'name').split()[0]]
    cmap = font.getBestCmap()
    width = sum(font['hmtx'].metrics[cmap.get(ord(ch), '.notdef')][0] for ch in (element.text or ''))*size/font['head'].unitsPerEm
    # Baseline-relative advance box; not an exact shaped glyph bounding box.
    return float(element.attrib['x']), float(element.attrib['y'])-size, width, size


def expected(source):
    nodes, edges, groups = [], [], {}
    for line in source.splitlines():
        t = shlex.split(line, comments=True)
        if not t:
            continue
        if t[0] in ('source', 'store', 'process', 'service', 'output', 'actor', 'state'):
            nodes.append(t[1])
        if t[0] == 'connect':
            edges.append((t[1], t[3], t[5] if len(t) > 5 else 'data', t[4] if len(t) > 4 else '', ''))
        if t[0] == 'message':
            edges.append((t[2], t[4], t[6], t[5], t[1]))
        if t[0] == 'transition':
            clauses = dict(zip(t[6::2], t[7::2]))
            label = t[5]
            if 'when' in clauses:
                label += '\n['+clauses['when']+']'
            if 'do' in clauses:
                label += '\n/ '+clauses['do']
            edges.append((t[2], t[4], 'transition', label, ''))
        if t[0] == 'group':
            groups[t[1]] = t[3:]
    return nodes, edges, groups


def inspect(image, source):
    root = ET.fromstring(image)
    _, _, width, height = map(float, root.attrib['viewBox'].split())
    issues = []
    def issue(code, objects):
        issues.append({'code': code, 'objects': objects})
    nodes = {e.attrib['data-node-id']: e for e in root.iter() if 'data-node-id' in e.attrib}
    groups = {e.attrib['data-group-id']: e for e in root.iter() if 'data-group-id' in e.attrib}
    routes = [e for e in root.iter() if 'data-edge-source' in e.attrib]
    wanted_nodes, wanted_edges, wanted_groups = expected(source)
    if list(nodes) != wanted_nodes:
        issue('fidelity.nodes', [wanted_nodes, list(nodes)])
    actual_edges = [(e.attrib['data-edge-source'], e.attrib['data-edge-target'], e.attrib['data-relation'], (e.find('s:title', NS).text or '').split(' · ', 1)[-1], e.attrib['data-message-id']) for e in routes]
    # Architecture/state IDs aren't authored route IDs; sequence message IDs are.
    comparable_edges = [(*e[:4], e[4] if root.attrib['data-family'] == 'sequence' else '') for e in actual_edges]
    if comparable_edges != wanted_edges:
        issue('fidelity.relationships', [wanted_edges, comparable_edges])
    node_boxes = {k: box(e.find('s:rect', NS)) for k, e in nodes.items()}
    group_boxes = {k: box(e.find('s:rect', NS)) for k, e in groups.items()}
    for a, b in itertools.combinations(node_boxes, 2):
        if overlaps(node_boxes[a], node_boxes[b]):
            issue('geometry.node-overlap', [a, b])
    for name, bounds in group_boxes.items():
        for member in wanted_groups.get(name, []):
            if member not in node_boxes or not contains(bounds, node_boxes[member]):
                issue('geometry.member-outside', [name, member])
        for member, child in node_boxes.items():
            if member not in wanted_groups.get(name, []) and overlaps(bounds, child):
                issue('geometry.false-membership', [name, member])
        for other, other_bounds in group_boxes.items():
            if other > name and overlaps(bounds, other_bounds):
                issue('geometry.group-overlap', [name, other])
    for name, element in nodes.items():
        for text in element.findall('s:text', NS):
            if not contains(node_boxes[name], text_box(text)):
                issue('geometry.node-text', [name, text.text])
    for line in source.splitlines():
        t = shlex.split(line, comments=True)
        if not t or t[0] not in ('source', 'store', 'process', 'service', 'output', 'actor', 'state') or t[1] not in nodes:
            continue
        for role, authored in [('name', t[2]), ('sub', t[3] if len(t) > 3 else '')]:
            actual = ''.join(e.text or '' for e in nodes[t[1]].findall('s:text', NS) if e.attrib.get('class', '').split()[0] == role)
            if re.sub(r'\s+', '', actual) != re.sub(r'\s+', '', authored):
                issue('fidelity.component-text', [t[1], role, authored, actual])
    for text in root.findall('.//s:text', NS):
        if not contains((0, 0, width+1, height), text_box(text)):
            issue('geometry.text-outside-canvas', [text.text])
    labels = [(e.attrib['data-edge-label'], box(e.find('s:rect', NS))) for e in root.iter() if 'data-edge-label' in e.attrib]
    for element in (e for e in root.iter() if 'data-edge-label' in e.attrib):
        for text in element.findall('s:text', NS):
            if not contains(box(element.find('s:rect', NS)), text_box(text)):
                issue('geometry.label-text', [element.attrib['data-edge-label'], text.text])
    for i, (name, bounds) in enumerate(labels):
        for other, other_bounds in labels[i+1:]:
            if overlaps(bounds, other_bounds):
                issue('geometry.label-overlap', [name, other])
        for node, node_bounds in node_boxes.items():
            if overlaps(bounds, node_bounds):
                issue('geometry.label-node', [name, node])
    for route in routes:
        path = route.find('s:path', NS).attrib['d']
        pairs = re.findall(r'(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)', path)
        if any(not (0 <= float(x) <= width and 0 <= float(y) <= height) for x, y in pairs):
            issue('geometry.connector-outside-canvas', [route.attrib['data-edge-source'], route.attrib['data-edge-target']])
    activations = [(e.attrib['data-activation'], box(e.find('s:rect', NS))) for e in root.iter() if 'data-activation' in e.attrib]
    for (actor, a), (other, b) in itertools.combinations(activations, 2):
        if actor == other and overlaps(a, b):
            issue('geometry.activation-overlap', [actor])
    if root.attrib.get('role') != 'img':
        issue('accessibility.role', [])
    for ref in root.attrib.get('aria-labelledby', '').split():
        if not any(e.attrib.get('id') == ref and e.text for e in root.iter()):
            issue('accessibility.name', [ref])
    occupancy = sum(w*h for _, _, w, h in node_boxes.values())/(width*height)
    return {'family': root.attrib['data-family'], 'nodes': len(nodes), 'edges': len(routes), 'groups': len(groups), 'width': width, 'height': height, 'node_area_fraction': round(occupancy, 4), 'issues': issues}


def svg_from_html(body):
    return '<svg'+body.split('<svg', 1)[1].split('</svg>', 1)[0]+'</svg>'


def raster_input(image):
    """Outline a QA copy with pinned glyphs; don't trust rasterizer font fallback.

    Downloadable SVG is untouched. This verifies declared typography geometry,
    not browser font loading or full-script shaping.
    """
    root = ET.fromstring(image)
    palette = dict(re.findall(r'(--[\w-]+):([^;\"]+)', root.attrib['style']))
    parents = {child: parent for parent in root.iter() for child in parent}
    for text in list(root.findall('.//s:text', NS)):
        role = text.attrib.get('class', 'name').split()[0]
        font, size = FONTS[role]
        scale = size/font['head'].unitsPerEm
        color = palette['--ink'] if role == 'name' else palette['--muted']
        if 'accent-label' in text.attrib.get('class', ''):
            color = palette['--accent']
        outline = ET.Element('{'+NS['s']+'}g', {'transform': f"translate({text.attrib['x']} {text.attrib['y']}) scale({scale} {-scale})", 'fill': color})
        glyphs = font.getGlyphSet()
        cmap = font.getBestCmap()
        cursor = 0
        for ch in text.text or '':
            name = cmap.get(ord(ch), '.notdef')
            pen = SVGPathPen(glyphs)
            glyphs[name].draw(pen)
            ET.SubElement(outline, '{'+NS['s']+'}path', {'d': pen.getCommands(), 'transform': f'translate({cursor} 0)'})
            cursor += font['hmtx'].metrics[name][0]
        parent = parents[text]
        parent.insert(list(parent).index(text), outline)
        parent.remove(text)
    return re.sub(r'var\((--[\w-]+)\)', lambda m: palette[m.group(1)], ET.tostring(root, encoding='unicode'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--binary', type=Path, required=True)
    parser.add_argument('--corpus', type=Path, default=LAB/'target/stress-review/corpus')
    parser.add_argument('--output', type=Path, default=LAB/'target/stress-review')
    parser.add_argument('--base', default='http://127.0.0.1:4184')
    parser.add_argument('--repeats', type=int, default=3)
    args = parser.parse_args()
    if args.repeats < 2:
        parser.error('Use at least two repeats to check determinism')
    args.output.mkdir(parents=True, exist_ok=True)
    attempt_dir = Path(tempfile.mkdtemp(prefix='attempts-', dir=args.output))
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    results = []
    for line in (args.corpus/'manifest.tsv').read_text().splitlines():
        name, expectation, title, focus = line.split('\t', 3)
        source_file = args.corpus/(name+'.diagram')
        source = source_file.read_text()
        result = {'id': name, 'title': title, 'focus': focus, 'expectation': expectation, 'source_sha256': hashlib.sha256(source.encode()).hexdigest()}
        outputs, times, codes = [], [], []
        artifact = args.output/(name+'.svg')
        for repeat in range(args.repeats):
            attempt = attempt_dir/(name+f'-attempt-{repeat}.svg')
            env = dict(os.environ, DIAGRAM_SOURCE=str(source_file.resolve()), DIAGRAM_OUTPUT=str(attempt.resolve()))
            start = time.perf_counter()
            try:
                run = subprocess.run([str(args.binary.resolve())], env=env, cwd='/tmp', capture_output=True, text=True, timeout=20)
                times.append(round((time.perf_counter()-start)*1000, 2))
                codes.append(run.returncode)
                outputs.append(attempt.read_text() if run.returncode == 0 else (run.stdout+run.stderr).strip())
                if run.returncode != 0 and attempt.exists():
                    result['partial_output_on_error'] = True
            except subprocess.TimeoutExpired:
                times.append(20000)
                codes.append(-1)
                outputs.append('Timed out after 20 seconds')
        result.update(cli_ms=times, median_cli_ms=statistics.median(times), deterministic=len(set(zip(codes, outputs))) == 1)
        rendered = all(code == 0 for code in codes)
        result['rendered'] = rendered
        if rendered:
            artifact.write_text(outputs[0])
            result.update(inspect(outputs[0], source))
            (args.output/(name+'-raster-input.svg')).write_text(raster_input(outputs[0]))
        else:
            result['error'] = outputs[0]
        try:
            url = args.base+'/draw?'+urllib.parse.urlencode({'source': source})
            start = time.perf_counter()
            body = opener.open(url, timeout=25).read().decode()
            result['http_ms'] = round((time.perf_counter()-start)*1000, 2)
            (args.output/(name+'.html')).write_text(body)
            result['http_source_retained'] = html.escape(source, quote=True) in body
            if rendered:
                result['http_svg_matches_cli'] = svg_from_html(body) == outputs[0]
            else:
                result['http_error_visible'] = 'role="alert"' in body and html.escape(outputs[0], quote=True) in body
            result['diagnostics'] = re.findall(r'data-diagnostic="([^"]+)"', body)
            result['review_points'] = dict(collections.Counter(code for code in result['diagnostics'] if code != 'routing.crossing'))
            if rendered and (result['width'] > 2400 or result['height'] > 1800):
                result['review_points']['presentation.large-canvas'] = 1
            result['url'] = url
        except Exception as error:
            result['http_error'] = str(error)
        if expectation.startswith('reject:'):
            result['passed'] = not rendered and expectation[7:] in result.get('error', '') and not result.get('partial_output_on_error', False)
        else:
            result['passed'] = rendered and not result.get('issues', [])
        result['passed'] &= result['deterministic'] and result.get('http_source_retained', False) and not result.get('http_error')
        result['passed'] &= result.get('http_svg_matches_cli', result.get('http_error_visible', False))
        results.append(result)
        print(name, 'PASS' if result['passed'] else 'FINDING', result.get('error', '')[:100] or f"{result['width']:g} x {result['height']:g}; {len(result['issues'])} geometry/fidelity issues", flush=True)
    counts = collections.Counter('expected_rejection' if r['passed'] and r['expectation'].startswith('reject:') else 'rendered_checked' if r['passed'] else 'finding' for r in results)
    metamorphic = {}
    forward = expected((args.corpus/'stress-grid-1.diagram').read_text())
    reverse = expected((args.corpus/'stress-grid-reversed.diagram').read_text())
    metamorphic['reversed_declarations_preserve_topology'] = set(forward[0]) == set(reverse[0]) and collections.Counter(forward[1]) == collections.Counter(reverse[1])
    grids = [tuple(expected((args.corpus/f'stress-grid-{i}.diagram').read_text())[1]) for i in range(1, 7)]
    metamorphic['six_distinct_generated_topologies'] = len(set(grids)) == 6
    baseline = args.output/'stress-boundaries.svg'
    original = (args.corpus/'stress-boundaries.diagram').read_text()
    for variation, source in [('comments', '# A comment\n\n'+original+'\n# Another comment\n'), ('theme', original+'\ntheme ink\n')]:
        source_file = args.output/('metamorphic-'+variation+'.diagram')
        output_file = args.output/('metamorphic-'+variation+'.svg')
        source_file.write_text(source)
        run = subprocess.run([str(args.binary.resolve())], env=dict(os.environ, DIAGRAM_SOURCE=str(source_file.resolve()), DIAGRAM_OUTPUT=str(output_file.resolve())), cwd='/tmp', capture_output=True, timeout=20)
        if run.returncode != 0 or not baseline.exists():
            metamorphic[variation] = False
        elif variation == 'comments':
            metamorphic['comments_leave_svg_identical'] = baseline.read_bytes() == output_file.read_bytes()
        else:
            def geometry(image):
                root = ET.fromstring(image)
                return [(e.tag, tuple((k, v) for k, v in e.attrib.items() if k in ('x', 'y', 'width', 'height', 'd', 'viewBox', 'data-node-id', 'data-edge-source', 'data-edge-target', 'data-group-id'))) for e in root.iter() if e.tag in ('{'+NS['s']+'}rect', '{'+NS['s']+'}path', '{'+NS['s']+'}svg')]
            metamorphic['theme_leaves_geometry_identical'] = geometry(baseline.read_text()) == geometry(output_file.read_text())
    receipt = {'engine_binary_sha256': hashlib.sha256(args.binary.read_bytes()).hexdigest(), 'repeats': args.repeats, 'timing_scope': 'CLI wall time includes process startup, layout, font/SVG serialization and file I/O; HTTP includes page composition and transport. These are local samples, not a load benchmark.', 'counts': dict(counts), 'metamorphic': metamorphic, 'cases': results}
    (args.output/'results.json').write_text(json.dumps(receipt, indent=2)+'\n')
    rows = []
    for r in results:
        detail = r.get('error') or f"{r['width']:g} × {r['height']:g} · {r['nodes']} nodes / {r['edges']} relationships"
        if r.get('issues') or r.get('review_points'):
            detail += ' · Review: '+str(r.get('issues', []))+' '+str(r.get('review_points', {}))
        image = '<img loading="lazy" src="'+r['id']+'.svg" alt="'+html.escape(r['title'], quote=True)+'">' if r['rendered'] else ''
        rows.append('<article><h2>'+html.escape(r['title'])+'</h2><p>'+html.escape(r['focus'])+'</p><b>'+('PASS' if r['passed'] else 'FINDING')+'</b><p>'+html.escape(detail)+'</p>'+image+'<p><a href="'+html.escape(r.get('url', '#'), quote=True)+'">Edit in the Incan lab →</a></p></article>')
    report = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Diagram stress review</title><style>body{font:15px system-ui;background:#f4f5f6;color:#263744;max-width:1200px;margin:32px auto;padding:0 20px}article{background:white;border:1px solid #ccd3d9;padding:24px;margin:20px 0}img{max-width:100%;max-height:900px;object-fit:contain;object-position:left top}a{color:#346680}h2{font-size:20px}</style><h1>Diagram stress review</h1><p>Unadjusted Incan-authored probes. '+html.escape(str(dict(counts)))+'</p>'+''.join(rows)+'</html>'
    (args.output/'index.html').write_text(report)
    print(json.dumps(dict(counts)))


if __name__ == '__main__':
    main()
