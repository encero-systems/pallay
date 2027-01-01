# Diagram vocabulary test drive

On dev.17, [the MCP companion](../../tools/mcp/README.md) and the CLI both use the same Incan parser, layout checks and SVG renderer. See [Local build](#local-build) for commands or try [the gallery](../../docs/implementation/typography.md).

A disposable syntax experiment for script-authored diagrams, implemented in Incan and lowered through Pallay's structured SVG primitives. It is not new Incan language syntax, a Pallay RFC or a frozen public API. Koheesio is unaffected.

The [historical browser prototype](legacy/browser.incn) used an older web toolchain. It remains available for reference outside the compiled source. The dev.17 executable runs offline and opens no network listener.

The gallery opens with five original diagrams from the world of [The 6:20 Ferry](../presentations/README.md). [Four sketches](src/ferry_examples.incn) explain the deadline, the crews’ decision, delay announcements and dispatch. The [terminal log](src/samples.incn) shows how to place a tall store, align related steps and attach notes. These fictional operations illustrate layout choices. Only the presentation calculates sailing times.

The other ten cases cover a pipeline, automatic and guided parallel checks, event ingestion, deployment, long labels, boundary placement, retries, a sequence and a state machine. See the [evaluation guide](../../docs/implementation/diagram-evaluation.md) for the checks and open questions.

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

## Preview a selected edit

[The Incan preview operator](src/editing.incn) accepts a sketch and a `DrawingEdit`. Use `inspect` with empty strings for the remaining fields to obtain a revision. Send that revision as `base` with `action="label"`, a named edge ID as `target` and the replacement as `value`. For `action="below"`, use the lower node as `target` and the upper node as `value`. The result carries proposed source, revision, SVG and layout warnings. Keep the original until the host accepts the proposal.

A label edit preserves comments, surrounding whitespace and the other declarations. Both the route and its visible label expose the same `data-edge-id`. An unlabelled route still carries its ID. A relative placement survives a new layout even when the lower node appears first in source order. The first implementation rejects cycles, repeated pins, grouped endpoints, conflicting alignment and a fixed row on the lower node. It permits different columns. The `below` suffix on a connection only changes the route.

The operator limits sketches to 24,000 characters and previews to 64 connections. See [the edit tests](tests/test_studio_edits.incn) for typed examples. The operator does not save projects or grant approval.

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
| `edge ticket a -> b "LABEL" request` | Give one architecture connection a stable ID, including when several connections share endpoints |
| `stroke ticket dashed`, `emphasize ticket` | Style a named connection by ID. Endpoint selectors remain available for unambiguous anonymous connections |
| `below audit api` | Place Audit vertically below API in an architecture diagram. This creates no new relationship |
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

Install the [pinned toolchain](../../docs/implementation/dev17.md). Start in this directory. Test first in a fresh test home because of [Incan #4935](https://github.com/encero-systems/incan/issues/4935).

```sh
set -e
oven lock --check
mkdir -p target/stress
export DIAGRAM_STRESS_OUTPUT="$PWD/target/stress"
oven test --locked tests --fail-on-empty --allow host.env.read --allow host.fs.write:path="$DIAGRAM_STRESS_OUTPUT"
oven build src/main.incn target/bin --locked
DIAGRAM_OUTPUT=target/pipeline.svg ./target/bin/pallay_diagram_lab
```

By default the CLI renders the publishing pipeline. Set `DIAGRAM_SOURCE` to a sketch path and `DIAGRAM_OUTPUT` to a new SVG path to render your own file. The output path is overwritten if it exists. To propose edits without writing a file, use the [MCP tools](../../tools/mcp/README.md).

## Adversarial stress review

The [stress review](STRESS.md) covers 30 probes. The test command above exports the sketches and manifest and checks the expected rejections. A successful export alone says nothing about visual readability.

## Deliberate limits

This experiment supports at most 24 components, six graph columns and authored row/span slots from one to eight, with one level of disjoint ownership groups. Automatic packing can add space beyond those authored slots. Sequence diagrams support up to 64 ordered messages. It is not a general-purpose constraint solver or an obstacle router. Complex fan-out and multiple boundary/annotation interactions need further routing work; visual inspection remains necessary. Unknown references and conflicting placements fail explicitly. Return lanes preserve cyclic topology, but shared gutters and crossings are not globally optimized.

Parser text budgets are 100 characters for titles and connection labels, 160 for subtitles, 100 for group titles and 240 for notes. Measured wrapping also splits long identifiers. Long prose belongs outside the diagram. The embedded font subsets and metric tables are pinned in [Pallay’s shared font manifest](../../assets/fonts/sources.json). Regeneration uses the development-only `tools/diagram-fonts.py`; the Incan runtime does not use Python. Reproducible SVG means identical source records, font data and engine/profile version produce identical markup; it is not a promise of identical raster antialiasing on every device. Labels are escaped, not treated as SVG markup. The local server accepts source text only; it never executes submitted Incan or shell code.

The decision to make after trying this is whether the vocabulary is expressive and pleasant enough, and whether composition hints earn their complexity. The syntax can be replaced while retaining the Incan records and renderer.
