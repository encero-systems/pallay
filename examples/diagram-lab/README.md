# Diagram vocabulary test drive

A disposable syntax experiment for script-authored diagrams, implemented in Incan and lowered through Pallay's structured SVG primitives. It is not new Incan language syntax, a Pallay RFC or a frozen public API. Koheesio is unaffected.

The browser lab at `http://127.0.0.1:4184/` has an editable source panel, a Draw button, a reference-inspired example, an automatic-layout example and standalone SVG download. Native HTML forms keep the experiment independent of a second JavaScript application. Parsing, diagnostics, component records, layout, SVG lowering and the lab page are all Incan-authored.

The gallery includes fifteen cases: an Incan-authored sequence and state machine plus the thirteen earlier probes: four [published Mermaid rewrites](SOURCES.md), the original reference/pipeline, automatic versus guided parallel checks, event ingestion, deployment, longer labels/annotations, a boundary stress test and a retry-loop case. Each published rewrite links to its source and states what was retained, approximated or rejected. These cases are probes, not a claim that every picture has passed visual QA.

## Engine revision editorial-1

The lab now separates authored records, semantic validation, font metrics, placement, routing, geometry checks and SVG lowering. This is still an experimental local vocabulary, not a frozen Pallay public API or a change to Incan language syntax.

- Architecture uses measured component boxes and flat ownership groups. Groups participate in placement; a foreign node cannot silently appear inside an enclosing boundary. Notes reserve space.
- Sequence diagrams use ordered `Message` records, actor lifelines, explicit response pairings, activation bars, self-messages and open arrowheads for events. Combined fragments, actor creation/destruction and timing intervals are not implemented.
- State machines use `Phase` and `StateTransition` records, one initial state, explicit terminal states, events, guards and effects. This is a static description, not an executing state-machine runtime. Terminal states cannot have outgoing transitions.
- Font sizing uses advance-width data from three pinned, bundled Adobe Source fonts. SVG exports embed their subsets. Kerning and ligatures are disabled so the measured advances match the selected typography. This is not a complete complex-script shaping engine; unsupported component text generates a diagnostic.
- Routing chooses deterministic orthogonal candidates, checks component/annotation/header obstacles and reserves measured label boxes. Crossings use a visible gap. Shared corridors, if unavoidable in this bounded search, produce a warning; this is not a claim of optimal routing.
- Icons and treatments are independent of component roles. A `source` does not implicitly receive a database icon. A `request` can be drawn dashed without changing its meaning to `signal`.

The design references are Cathryn Lavery's [Diagram Design skillset](https://github.com/cathrynlavery/diagram-design/tree/7a12007b5a4246894f342a2e52e78facbc62eca3). Semantic patterns, type-specific layouts, explicit connector clearance and content-derived legends inform the engine. Editorial complexity budgets are guidance rather than permission to discard nodes or return relationships. No runtime dependency on that skill, an AI model or its Python scripts is introduced.

## Incan authoring

The new examples are authored as Incan records in [family_examples.incn](src/family_examples.incn). `authoring.sketch()` exports editable text from those records; `semantics.normalize()` validates the family and derives the geometry projection. Direct consumers call `arrange(diagram)` and `svg(layout)` without going through the sketch parser.

```incan
from records import Diagram
from authoring import actor, request, response
from layout import arrange
from drawing import svg

fetch = request("fetch", "client", "api", "Get order")
diagram = Diagram(
    title="Order lookup", family="sequence", theme="steel",
    nodes=[
        actor("client", "Client"),
        actor("api", "Order API"),
    ],
    messages=[
        fetch,
        response("reply", fetch, "200 OK"),
    ],
)
```

The prepared compiler needs explicit imported model-valued defaults in a few places; application source supplies those values in Incan. Generated Rust is never patched.

## Try the vocabulary

```text
diagram "A daily report"
describe "Orders are validated and published to an internal portal."
theme paper

source orders "Orders" "PostgreSQL"
process validate "Validate" "Schema + freshness"
output report "Report" "Internal portal"

group platform "Analytics platform" validate report
accent report
connect orders -> validate "SQL"
connect validate -> report "PUBLISH" accent
```

IDs identify components; labels may change independently. Quotes preserve spaces. Comments start with `#` outside quotes. Quoted text supports escaped quotes, backslashes and `\n`. Each declaration occupies one line.

| Declaration | Meaning |
| --- | --- |
| `family architecture`, `family sequence`, `family state` | Select the semantic family; architecture is the default |
| `source`, `store`, `process`, `service`, `output` | ID, quoted title, optional quoted subtitle |
| `connect a -> b "LABEL"` | Directed data connection; label is optional |
| `connect a -> b "EVENT" signal` | Dashed signal connection |
| `connect a -> b "PUBLISH" accent` | Emphasized path |
| `connect a -> b "READ" data below` | Explicit lower routing lane |
| `group id "Title" a b c` | One platform boundary around listed components |
| `column a b` | A column containing those IDs; repeat in left-to-right order |
| `row a 2` | One-based row constraint |
| `span a 4` | Component spans four rows |
| `accent a` | Emphasize this component |
| `note a "Explanation"` | Editorial note below the component |
| `icon a database` | Explicit icon: `none`, `database`, `server`, `document`, `user` |
| `treatment a external` | Independent treatment: `plain`, `filled`, `external` |
| `stroke a -> b dashed` | Override stroke without changing relationship meaning |
| `emphasize a -> b` | Emphasize a relationship independently of its kind |
| `before a b c` | Composition order without introducing domain connections |
| `align a b c` | Prefer the same row; containment takes priority and unmet alignment is reported |
| `actor a "Client"` | Sequence participant, optionally with a subtitle |
| `message m a -> b "Get order" request` | Ordered message: `request`, `response`, `event` |
| `message r b -> a "200 OK" response m` | Response paired to earlier request `m` |
| `state queued "Queued"` | State-machine phase, optionally with a subtitle |
| `initial queued`, `terminal done` | Exactly one initial state; any number of terminal states |
| `transition t a -> b "Retry" when "attempt < 3" do "increment"` | Event, optional guard and optional effect |
| `theme paper`, `theme steel`, `theme ink` | Warm/coral, cool/blue or monochrome presentation |

Without columns, layers are inferred from a forward placement backbone. Connections are considered in declaration order; an edge that closes a cycle is kept as a return relationship and routed below the components. This affects placement only: no relationship is deleted or reversed. With explicit columns, every component must be placed exactly once. Positioning is deterministic. Declaration order breaks placement/routing ties. `row` is a slot inside the component's ownership group, or a preferred slot for an ungrouped component; whole placement units can shift to preserve containment and annotation clearance. `align` is a preference with explicit diagnostics, while `before` is an ordering constraint and contradictory ordering fails. No domain edge is invented to satisfy composition. Skip connections, return arrows, self-loops and authored backwards/same-column links use lower lanes rather than crossing component boxes.

The parser produces ordinary Incan `Diagram`, `Component`, `Connection`, `Group` and `Note` records. Scripts can construct these same records directly and call `arrange()` followed by `svg()`. The text vocabulary is an optional authoring frontend over those records.

## Local build

### Open from another device on the same Wi-Fi

The Incan preview binds to loopback. A localhost link opened on an iPad refers to the iPad itself. With the lab already running, the optional development transport can forward a specific private Wi-Fi address to it:

```sh
python3 tools/diagram-lab-lan.py --bind YOUR_MAC_WIFI_IPV4
```

Open `http://YOUR_MAC_WIFI_IPV4:4184/` on the other device. The address must be the Mac's current private IPv4 address. The forwarder contains no application logic; parsing, rendering and HTTP routes remain in the Incan lab. It runs only while the forwarding process and the lab are running. This is local network access, not an internet deployment.

### Compile and serve

Use the same prepared 0.6 compiler as the Koheesio migration. The manifest's relative `incan_web_macros` path points to that existing development checkout, as a workaround for the tracked std.web packaging limitation. It must be adjusted for a different local toolchain arrangement.

```sh
INCAN=/path/to/compatible/incan \
DIAGRAM_ALLOW_GENERATED_CARGO=1 \
DIAGRAM_RUST_TOOLCHAIN=/path/to/matching/rust-toolchain \
  bash tools/diagram-lab
```

Run from the Pallay root. The opt-in workaround applies only to the recognized Incan #2241 Oven registry-closure failure. Cargo compiles unchanged generated output, with hashes checked before and after; no Rust is authored or patched. This is a local preview, not normal Oven delivery or a production release.

The built binary also exports from a source file without starting the server:

```sh
DIAGRAM_SOURCE=example.diagram DIAGRAM_OUTPUT=example.svg \
  examples/diagram-lab/target/development/debug/pallay_diagram_lab
```

Focused checks:

```sh
INCAN=/path/to/compatible/incan bash tools/diagram-lab test
```

## Adversarial stress review

The separate [stress review](STRESS.md) retains thirty Incan-authored probes: twenty layout cases and ten expected rejections. Open `/stress` in the running lab to inspect them. The original fifteen-case gallery remains unchanged. Failed probes are retained without per-case placement repairs; passing geometry checks is not a claim of visual readability.

Export the corpus with the focused tests above, then run the development-only checks:

```sh
DIAGRAM_STRESS_OUTPUT="$PWD/examples/diagram-lab/target/stress-review/corpus" \
INCAN=/path/to/compatible/incan bash tools/diagram-lab test
/path/to/font-tools/python tools/diagram-stress-qa.py --binary /path/to/pallay_diagram_lab
NODE_PATH=/path/to/node_modules node tools/diagram-stress-render.cjs
```

The independent checker needs `fonttools`; raster inspection needs `sharp`. QA raster copies outline text from pinned font files to avoid rasterizer font substitution. Neither tool changes downloadable SVGs or participates in the Incan runtime.

## Deliberate limits

This experiment supports at most 24 components, six graph columns and authored row/span slots from one to eight, with one level of disjoint ownership groups. Automatic packing can add space beyond those authored slots. Sequence diagrams support up to 64 ordered messages. It is not a general-purpose constraint solver or an obstacle router. Complex fan-out and multiple boundary/annotation interactions need further routing work; visual inspection remains necessary. Unknown references and conflicting placements fail explicitly. Return lanes preserve cyclic topology, but shared gutters and crossings are not globally optimized.

Parser text budgets are 100 characters for titles and connection labels, 160 for subtitles, 100 for group titles and 240 for notes. Measured wrapping also splits long identifiers. Long prose belongs outside the diagram. The embedded font subsets and metric tables are pinned in `assets/fonts/sources.json`. Regeneration uses the development-only `tools/diagram-fonts.py`; the Incan runtime does not use Python. Reproducible SVG means identical source records, font data and engine/profile version produce identical markup; it is not a promise of identical raster antialiasing on every device. Labels are escaped, not treated as SVG markup. The local server accepts source text only; it never executes submitted Incan or shell code.

The decision to make after trying this is whether the vocabulary is expressive and pleasant enough, and whether composition hints earn their complexity. The syntax can be replaced while retaining the Incan records and renderer.
