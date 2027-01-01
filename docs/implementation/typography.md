# Typography in Pallay

The diagram gallery and the ferry use the same three bundled faces and the same integer advance calculation. [Metric tables](../../src/font_data.incn) and [embedded font CSS](../../src/font_assets.incn) are generated data. [Pallay](../../src/typography.incn) owns glyph measurement, fallback, wrapping and line width. Keep kerning and ligatures off in rendered labels. These widths describe the bundled subsets. They do not model general text shaping.

## Choose a measurement

- `measure_text(text, size, widths)` returns a result. Use `sans_metrics()`, `body_metrics()` or `mono_metrics()` as the widths. Unknown characters and nonpositive sizes are errors. All three tables are in thousandths of an em. Round up once per line.
- `text_advance(value, role, size)` uses the semibold face by default. Notes use regular text. Labels, tags, subtitles (role `sub`) and legends use monospace. During tentative placement an unknown glyph reserves one em. Check `supports_text(value)` before accepting a title.
- `wrap_text(value, width, role, size)` splits long identifiers and wraps at word boundaries. `widest_line(lines, role, size)` returns the largest measured width. A single glyph can exceed a narrow box. Validate the final width.
- `font_css()` embeds the three subsets. Include the [font notices](../../assets/fonts/README.md) with exported files. The [ferry](../../examples/presentations/README.md) can load the same CSS from a file instead of linking a large string into the renderer.

## Run the independent gallery

Use the [isolated dev.17 kit](../../llms.txt) for macOS arm64. Start at the repository root in zsh or bash. The commands stage a small Pallay package and an independent consumer. The manifest in `packaging/typography` describes this test package only. Its source is extracted directly from Pallay. The consumer lock pins those exact bytes. If they change, review the diff before updating the staged dependency and its checked-in lock.

```sh
set -e
out=$(mktemp -d)
lib="$out/metriclib"
app="$out/gallery"
mkdir -p "$lib/src/document" "$lib/src/targets" "$app/src"
cp packaging/typography/loaf.toml "$lib/"
cp src/{font_data,font_assets,font_styles,typography}.incn "$lib/src/"
cp src/document/tree.incn "$lib/src/document/"
sed -n '/^pub def escape(/,/^$/p' src/targets/web.incn > "$lib/src/targets/web.incn"
sed -n '/^pub from typography import /p; /^pub from font_styles import /p; /^pub from font_data import /p; /^pub from document.tree import /p' src/lib.incn > "$lib/src/lib.incn"
cp packaging/typography/gallery/{loaf.toml,oven.lock} "$app/"
cp packaging/typography/gallery/main.incn "$app/src/"
cp examples/diagram-lab/src/{profiles,geometry,records,layout,quality,routing,sequence,semantics,language,authoring,family_examples,ferry_examples,samples,drawing}.incn "$app/src/"
cd "$app"
oven lock --check
oven build src/main.incn bin --locked
./bin/probe
```

The consumer imports through `pub::pallay`, then parses, arranges and renders fifteen examples. It checks component and route counts, embedded fonts and repeatable SVG output. This is a package-boundary check. It excludes the web server, the historical stress corpus and the full root library. The [ferry rehearsal](../../examples/presentations/README.md) separately covers timeline samples and the strict measurement path.
