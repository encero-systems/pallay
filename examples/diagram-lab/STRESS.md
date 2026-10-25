# Diagram engine stress review

Reviewed locally on 22 October 2026 against experimental engine `editorial-1`. This pass tests the existing vocabulary and engine; it does not redesign the language or repair individual layouts.

The north star is a readable diagram from a meaningful description, without repeated coordinate adjustments. Topology preservation and deterministic output are necessary, but neither proves that a diagram is easy to read.

## Corpus and evidence

Thirty fixtures are authored in [stress_examples.incn](src/stress_examples.incn): twenty layout probes and ten deliberately invalid inputs. They cover labeled fan-out/fan-in up to 24 components, all-to-all connections, parallel edges, return paths and self-loops, four ownership boundaries with annotations, long identifiers and prose, non-ASCII text, six distinct generated layered graphs, reversed node declaration order, 24 sequence participants, 64 messages, nested calls, and guarded state-machine loops. These are synthetic adversarial cases, not a representative sample of real diagrams or exhaustive fuzzing.

Open [the stress index](http://192.168.178.22:4184/stress) on the same Wi-Fi, or `/stress` on the loopback preview. Every input remains editable, including cases that fail. The original fifteen examples remain in their separate gallery.

The independent runtime checker retains SVGs, source files, HTTP pages and findings in [results.json](target/stress-review/results.json). Each source is exported three times from the compiled Incan binary, from `/tmp`, then submitted through the live HTTP route. It checks determinism, CLI/HTTP SVG equality, source retention, component IDs and visible component text, directed relationships and sequence message IDs, group ownership, measured text fit, label collisions, connector canvas bounds and overlapping activation bars. Expected rejections must produce no partial output and must retain the submitted source in a visible browser error response.

Current outcome: seventeen layout cases pass those structural checks, three produce findings, and all ten invalid cases are rejected as expected. Seventeen checked pictures does not mean seventeen visually polished diagrams: shared corridors and oversized canvases are recorded separately as review points. The original fifteen examples pass the existing independent checks. All twenty-two focused Incan tests pass; those tests include corpus export and expected rejection checks, not an assertion that every layout probe succeeds.

Four additional properties pass: six generated cases have distinct topologies; reversing node declarations preserves the relationship multiset; comments and blank lines leave SVG bytes unchanged; changing theme leaves geometry unchanged.

## Reproducible defects

| Finding | Evidence | Required behavior |
| --- | --- | --- |
| Router gives up on a modest dense graph | The eight-component, sixteen-edge all-to-all fixture fails with `No clear route and label space`. [A reduced eight-node, six-edge case](stress-repros/mesh.diagram) retains the failure. No single remaining edge can be removed while retaining this failure in that reduction; this is not a claim of global minimality. | Search/repack alternatives before requiring manual composition. Preserve every authored relationship and report limits honestly. |
| Nested activations hide one another | `stress-sequence-nested` produces two overlapping activation rectangles on the API lifeline. The glyphs and relationships survive, but the activation depth is invisible. | Offset nested activation bars and attach messages to the correct depth. |
| Rightmost self-call is clipped | [The two-actor, four-message reduction](stress-repros/activation.diagram), also retained as `stress-sequence-self-last`, puts a connector at x=612 inside an SVG only 594 units wide. It also reproduces activation overlap. | Compute canvas bounds from the final routed geometry, including self-calls and labels. |

These are renderer/layout findings, not identified Incan compiler defects. They are retained as probes with a rendering expectation, rather than tests that permanently require the buggy behavior. No public issues were filed in this pass.

## Readability and performance limits

The ungrouped 22-way fan-out preserves all 24 components and 44 connections, but produces a 1,021 × 2,660 canvas. Adding a group increases its height to 3,356. Shared-corridor warnings rise to 34 and 35 respectively. The six-way version already has three shared-corridor warnings. A diagram can pass collision checks while still making paths difficult to trace.

The 24-participant sequence is 6,720 pixels wide. The 64-message sequence is 4,948 pixels tall. Neither silently omits content, but a single full-size SVG needs better navigation or deliberate publication pagination. Shrinking either to fit a small viewport makes the labels impractical.

The nested sequence is 1,766 pixels wide because one long message determines the gap between every actor pair. A future layout should allocate spacing locally rather than inflate the entire sequence for one message.

In local debug-build samples, the large labeled fan-outs take several seconds, compared with a fraction of a second for the smaller cases. Per-attempt values are retained in the receipt. CLI measurements include process startup, layout, SVG/font serialization and file I/O; HTTP measurements also include page construction and local transport. These are a small local sample, not release-build performance, a load benchmark or a browser paint measurement.

The typography probe preserves XML-shaped text, quoted strings, long identifiers and accents. Greek text produces `font.unsupported-glyph`; the pinned subsets are not a complete international typography solution. That warning is not treated as proof of acceptable rendering.

## Visual verification boundary

All successfully rendered probes have raster review copies and a [contact sheet](target/stress-review/contact-sheet.png). The contact sheet and individual nested-sequence and typography images were inspected. Initial sharp/libRSVG output substituted fonts despite Fontconfig setup. The final QA copies therefore turn text into glyph outlines using the pinned TTF metrics and outlines, with the engine's declared kerning/ligature-disabled policy. Original downloadable SVGs remain unchanged. This makes the geometry review independent of rasterizer font fallback; it does not certify browser font loading, full-script shaping or an actual iPad session. No browser automation surface was available in this session. HTTP was verified through the Mac's Wi-Fi address.

The lab, fixtures, parsing and rendering remain Incan-authored. Python and Node are development-only orchestration and independent artifact inspection tools. The existing #2241 Oven delivery limitation still requires the established local build of unchanged generated output; these results are local preview evidence.

## Next priorities

1. Fix self-call canvas bounds and nested activation depth, with regression coverage for the retained reductions.
2. Improve routing recovery, independent lanes and edge-label allocation; use the reduced mesh and both fan-outs as acceptance cases.
3. Replace global sequence spacing with local constraints and design an overview/detail or paginated presentation for large diagrams.
4. Expand typography coverage and make missing glyphs explicit across all text roles.
5. Run unfamiliar real diagrams through the same corpus before reconsidering the vocabulary. Do not add placement commands to compensate for engine failures.

## Reproduce

```sh
DIAGRAM_STRESS_OUTPUT="$PWD/examples/diagram-lab/target/stress-review/corpus" \
INCAN=/path/to/compatible/incan bash tools/diagram-lab test
/path/to/font-tools/python tools/diagram-stress-qa.py --binary /path/to/pallay_diagram_lab
NODE_PATH=/path/to/node_modules node tools/diagram-stress-render.cjs
```

The checker requires `fonttools`; the raster tool requires `sharp`. Sources and final exports are retained alongside the receipt. Timing samples should be collected without competing builds or rendering jobs.
