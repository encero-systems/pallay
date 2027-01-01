# Authoring with executable Weave

Pallay's authoring layer is Incan. Authors write reusable component functions, content, state, expressions, transitions, bindings and appearance declarations. HTML, CSS and JavaScript are permitted lowering formats. An author does not need to add a JavaScript controller to implement the supported interactions.

The current API is development-stage and supports static composition and session-local browser projection. It is not the complete Pallay 0.1 contract.

## A reusable interactive component

From a package with `pallay = { path = "../.." }` under `[dependencies]`:

```incan
from pub::pallay import (
    Experience, Value, ValueKind, StateField, Transition, Mutation,
    Presentation, PresentationKind, experience, group, button, text_node,
    state, negate, activate,
)


def disclosure() -> Experience:
    fields = [StateField(name="open", kind=ValueKind.Flag, initial=Value.flag(false))]
    transitions = [Transition(name="toggle", mutations=[Mutation(state="open", value=negate(state("open")))])]
    root = group("example", [button("toggle", "Details"), text_node("body", "Authored in Incan.")])
    return experience(
        "Disclosure", "Disclosure example", root, fields, transitions,
        [Presentation(node="body", kind=PresentationKind.Visible, value=state("open")),
         Presentation(node="toggle", kind=PresentationKind.Expanded, value=state("open"))],
        [activate("toggle", "toggle")],
    )
```

`activate` is a no-payload semantic activation binding. Value controls use `EventBinding` and `payload()`; the initial browser value-change payload is text. All expressions are typed data. `choose`, `equal`, `add`, `concat` and `lookup` compose through normal Incan functions, with no source-code evaluation.

## Surface and styling

`SurfaceNode` is recursive. Use unique identities when composing reusable instances. Declare accessible names for controls. Content is escaped text; a content binding updates text without interpreting HTML. Tables retain native table semantics, controls retain keyboard behavior, and graph primitives may lower to SVG.

The initial appearance boundary is an Incan-authored stylesheet plus appearance names on nodes. A presentation bound to `Appearance` replaces that name, so include the base class in the expression. Authors may declare CSS in Incan; generated target CSS is not a second application implementation. A structured token/layout/asset API remains planned. HTML attribute support is explicitly limited by the lowerer and is not a cross-target compatibility promise.

## State and consequence

`experience(...)` derives local session-state and projection-flow declarations in `ExperienceContractV2`. It never invents application authority. Direct construction can supply an explicit semantic contract, but the executable target rejects unsupported effects, ports, capabilities, durable state and cross-instance recovery.

Assignments read the same pre-transition state and commit together. A rejected transition leaves every field untouched. Portable numbers are safe integers. Both branches of a conditional must type-check, even though only the selected branch evaluates.

Do not encode a workflow rerun, a saved record, learner progress or admission as a successful local flag. Those require domain ports and outcome contracts, which this first executable runtime does not implement.

## Validation and publication

`lower_web(app, interactive=true)` validates the woven model, target and HTML projection, then returns `WebOutput`. Failure returns diagnostics and no files. `interactive=false` emits static HTML/CSS/plan without JavaScript and rejects transitions/events; author an explicit static alternative when needed.

`publish_web` writes validated files and `receipt.json` to a caller-owned generated directory. `BuildIdentity` supplies the actual compiler identity and declared source inputs; the publisher reads and hashes those bytes. The development wrapper records the compiler executable hash and version. Input/output manifests and publication identity are reproducible development evidence, not signed release attestations or proof of full release conformance. The build directory may contain old unrelated files; only receipt-listed outputs belong to that publication. I/O failure can leave a partial directory without a fresh complete receipt, so publishing/activation must check the receipt before use. Atomic release activation is still outstanding.

The optional `TraceCommand` probes generate `reference.json` through the Incan reducer. Browser tests run the emitted runtime against those expected state transitions. These are developer conformance probes, not persisted domain operations or observation retention.

## Run the proof packages

```console
oven lock --check
oven build src/main.incn target/bin --locked
./target/bin/pallay examples
node --test tests/browser/*.test.mjs
node tools/serve.mjs
```

The [dev.17 build](implementation/dev17.md) uses the isolated installation supplied through `INCAN_HOME`. The executable checks each lock, builds each example with Oven and passes the compiler identity to the publication target.

- `examples/course/src/app.incn`: content, code, bounded progression and disclosure.
- `examples/koheesio/src/app.incn`: 90 fixture runs, task/run selection, history matrix/table, metadata, view switching, collapse and dock expansion.

These consumers preserve the original course and Koheesio repositories. They demonstrate package authoring, not completed product migration, production graph layout, live engine observations, historical source lookup or real logs.

## Mechanics and ownership

The browser plan contains the authored state, transitions and bindings. `src/targets/browser_runtime.incn` emits one generic JavaScript interpreter for event delivery and DOM updates. It has no course or Koheesio-specific branches. The Incan reference reducer remains the portable behavior oracle.

This is an initial browser backend beneath Pallay's target boundary. Omerus is the intended companion for reusable interactive mechanics and native hosting. The backend does not claim to be an Omerus implementation. Domain adapters remain with their owning applications.

## Independent switches in a static publication

The Signal example uses the experimental in-repository `weave.switches` module. This profile covers one to eight independent checkboxes, all initially clear, and up to 64 named Boolean outcomes. A change flips one flag. Use the full Weave model for a transition that changes multiple fields or needs arbitrary values.

This example comes from the source tree. The standalone Signal project includes the modules directly. Package exports are still pending.

```incan
from document.controls import Toggle
from weave.switches import Switches, Outcome
from weave.contracts import negate, state


pub def light() -> Result[str,str]:
    switch = Toggle(name="lamp",label="Light")
    on = Outcome(name="lit",when=state("lamp"),exclusive="bulb")
    off = Outcome(name="dark",when=negate(state("lamp")),exclusive="bulb")
    scene = Switches(name="fixture",controls=[switch],outputs=[on,off])
    table = scene.compile()?
    assert scene.check_edges(table)?==2
    return table.save()
```

Every combination must select exactly one member of each named exclusive group. Try setting both conditions to `state("lamp")`. Compilation of the table fails because neither alternative applies when the lamp is off.

The compiler evaluates the conditions in declaration order. The first flag has weight one. The web target derives selectors from the rows and drops flags that cannot affect a particular outcome. A publisher can call `table.reopen(text)` to check a COMIC projection against the trusted compiled definition. Changed names, versions, rows and trailing data must fail. The browser does not need to parse the record to display the page.

See [Signal](../examples/motion-web/opening/signal.incn) and its [independent checks](../examples/motion-web/opening/proof.incn).

## Articles, diagrams and print

Compose a chapter with [article elements](../src/document/articles.incn). Pass literal source to `listing` or `code`. The [publication target](../src/targets/publication_web.incn) escapes it once and checks local identities and control targets. For example, an internal link to `#source` needs a section or heading with the identity `source`. A missing target or a repeated identity fails rendering. Use the same drawing with distinct resource IDs when two editions share a page.

For a set of alternatives, give each [Specimen](../src/document/comparison.incn) its own short lowercase ID, label, drawing and caption. Choose an existing ID as the initial selection. Supply a distinct radio group for each study. Pass `study.view()` to the body and `comparison_styles(study)` to the publication CSS. The fieldset supplies a legend and keyboard controls. The generated selection rules use CSS `:has()`, so use a current browser. The number of rules grows linearly with the number of examples.

See the [guide](../examples/motion-web/opening/guide.incn) for the three drawing stages and the [worksheet](../examples/motion-web/opening/press.incn) for an A4 edition. Give the parts that carry meaning their own names. Targeting a route by its stroke width can erase it in print when the renderer changes numeric formatting.
