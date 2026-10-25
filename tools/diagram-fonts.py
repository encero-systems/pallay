#!/usr/bin/env python3
"""Prepare pinned font assets and metric data; not part of the diagram runtime.

Requires fonttools and brotli in an isolated development environment. The Incan
engine owns measurement, wrapping and layout; this tool only extracts font data.
"""
import base64
import hashlib
import json
from pathlib import Path
import urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1] / 'examples/diagram-lab'
FONTS = ROOT / 'assets/fonts'
FONTS.mkdir(parents=True, exist_ok=True)

def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'Pallay-diagram-font-assets'})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()

manifest_path = FONTS / 'sources.json'
if manifest_path.exists():
    manifest = json.loads(manifest_path.read_text())
else:
    manifest = {'fonts': [], 'revisions': {}}
    for repo in ['source-sans', 'source-code-pro']:
        commit = json.loads(fetch(f'https://api.github.com/repos/adobe-fonts/{repo}/commits/release'))['sha']
        manifest['revisions'][repo] = commit
    for repo, name, family, weight in [
        ('source-sans', 'SourceSans3-Regular', 'Pallay Sans', 400),
        ('source-sans', 'SourceSans3-Semibold', 'Pallay Sans', 600),
        ('source-code-pro', 'SourceCodePro-Regular', 'Pallay Mono', 400),
    ]:
        rev = manifest['revisions'][repo]
        manifest['fonts'].append({'name': name, 'family': family, 'weight': weight,
                                 'url': f'https://raw.githubusercontent.com/adobe-fonts/{repo}/{rev}/TTF/{name}.ttf'})
    for repo, rev in manifest['revisions'].items():
        entries = json.loads(fetch(f'https://api.github.com/repos/adobe-fonts/{repo}/contents?ref={rev}'))
        license_entry = next(e for e in entries if 'LICENSE' in e['name'].upper() or 'OFL' in e['name'].upper())
        (FONTS / f'{repo}-LICENSE.txt').write_bytes(fetch(license_entry['download_url']))

characters = ''.join(chr(n) for n in list(range(32, 0x300)) + list(range(0x2000, 0x2070)) + [0x2190,0x2191,0x2192,0x2193,0x2264,0x2265,0x2713,0x2715])
css = []
metric_functions = []
for entry in manifest['fonts']:
    name = entry['name']
    ttf = FONTS / (name + '.ttf')
    if not ttf.exists():
        ttf.write_bytes(fetch(entry['url']))
    digest = hashlib.sha256(ttf.read_bytes()).hexdigest()
    if 'sha256' in entry and entry['sha256'] != digest:
        raise SystemExit('Pinned font checksum mismatch: ' + name)
    entry['sha256'] = digest
    font = TTFont(ttf)
    cmap = font.getBestCmap()
    units = font['head'].unitsPerEm
    metrics = {ch: round(font['hmtx'].metrics[cmap[ord(ch)]][0] * 1000 / units)
               for ch in characters if ord(ch) in cmap}
    function = 'sans_metrics' if entry['weight'] == 600 else ('mono_metrics' if 'Mono' in entry['family'] else 'body_metrics')
    metric_functions.append('pub def ' + function + '() -> Dict[str, int]:\n    return {\n' + ''.join('        '+json.dumps(ch,ensure_ascii=False)+': '+str(width)+',\n' for ch,width in metrics.items()) + '    }\n')
    options = subset.Options()
    options.layout_features = []
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=characters)
    subsetter.subset(font)
    font.flavor = 'woff2'
    woff = FONTS / (name + '.woff2')
    font.save(woff)
    entry['subset_sha256'] = hashlib.sha256(woff.read_bytes()).hexdigest()
    encoded = base64.b64encode(woff.read_bytes()).decode()
    css.append('@font-face{font-family:"'+entry['family']+'";font-weight:'+str(entry['weight'])+';src:url(data:font/woff2;base64,'+encoded+') format("woff2")}')
(FONTS / 'embedded.css').write_text('\n'.join(css))
(ROOT / 'src/font_assets.incn').write_text('"""Generated embedded font assets. Regenerate with tools/diagram-fonts.py."""\n\npub def embedded_css() -> str:\n    return '+('"""'+'\n'.join(css)+'"""')+'\n')
(ROOT / 'src/font_data.incn').write_text('"""Generated advance widths in 1/1000 em from the pinned bundled fonts.\n\nRegenerate with tools/diagram-fonts.py. Kerning and ligatures are disabled in SVG.\n"""\n\n'+'\n'.join(metric_functions))
manifest_path.write_text(json.dumps(manifest,indent=2)+'\n')
print('Prepared three pinned fonts, embedded CSS and Incan glyph-advance data')
