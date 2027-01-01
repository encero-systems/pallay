# Pallay

[Build the interactive ferry](examples/presentations/README.md) · [Run the diagram gallery](docs/implementation/typography.md) · [Incan and Oven for agents](llms.txt)

**Pallay is the Incan-native authored-experience system.** It lets an author construct an interface and state what must remain true when that interface observes or acts on the world.

Pallay's composition engine is **Weave**:

```text
Surface       what is constructed and experienced
Consequence   what must remain semantically true
Binding       how the two are connected
```

A woven experience can be validated and lowered to different targets without silently losing its declared accessibility, authority, state, privacy, provenance, temporal, relationship, or recovery requirements.

## Status

Pallay now has an executable Incan authoring library and static/browser lowering foundation. The package version is `0.1.0-dev.1`; the product and Roadmap refer to the intended release line as **Pallay 0.1**. The public facade supports typed Surface composition, state transitions, bindings, validation, an Incan reference reducer, target plans and development publication receipts. Independent course and Koheesio consumer packages exercise the import boundary. Existing semantic probes, architecture decisions and the broader v0.1 Roadmap remain in place. It does not yet implement the complete v0.1 target family or claim production readiness.

## V0.1 direction

Pallay v0.1 is **scenario-broad and target-narrow**. It must turn the experience pressures established by fifteen design test-drive scenarios into an executable conformance corpus while initially supporting three target profiles:

- static web publication;
- interactive browser applications;
- native desktop experiences through Omerus.

The real proof surfaces are Pallay's complete website, an Encero AI Workbench browser slice, a Minutary native slice, and the cross-target Coconut reference. The Pallay site itself—homepage, docs, RFCs, whitepapers, search, versioned content, and interactive examples—must be authored with Pallay and powered by Incan before v0.1 ships.

## Ownership boundary

- Applications and domains own their meaning, rules, artifacts, reconciliation, and authorities.
- Pallay owns authored Surface, Consequence, Binding, validation, inspection, and lowering policy.
- Targets and runtimes provide mechanisms.
- IncQL owns backend-neutral logical query, plan, transformation, and materialization semantics; physical binding and execution remain downstream.
- IncQL-DB is the intended typed durable-storage owner where it is eventually implemented and adopted.
- Hees.ai owns governed model, Package, and runtime facts within its boundary.
- Omerus is the designated companion for interactive target mechanics. The v0.1 integration must supply those mechanics without acquiring application persistence, synchronization truth, query meaning, or domain authority.

## Read next

| Document | Purpose |
| --- | --- |
| [Pallay positioning paper](docs/whitepapers/pallay.md) | Complete product and architectural thesis |
| [Architecture decisions](docs/architecture/README.md) | Durable Weave boundaries and invariants |
| [RFC 000](docs/rfcs/000_pallay_charter.md) | Draft normative charter |
| [RFC reconciliation](docs/rfcs/RECONCILIATION.md) | Disposition and rewrite plan for RFC 001–015 |
| [Roadmap](docs/roadmap.md) | Scenario-broad, target-narrow v0.1 and later expansion |
| [Pallay Motion](docs/implementation/motion-basics.md) | Build and inspect a deterministic score |

## Build Pallay

Use the [public Incan and Oven 0.6.0-dev.17 kit](https://github.com/encero-systems/incan-pub-playground/releases/tag/pallay-dev17-59da4ef7) on Apple silicon macOS. Follow the kit installation instructions, keep the same terminal open and change into the checkout. The root package resolves its dependencies from the installed toolchain. It needs no sibling repositories, compiler source checkout, registry account or Node installation.

```sh
set -e
oven lock --check
oven build src/lib.incn --locked
oven build src/main.incn target/bin --locked
./target/bin/pallay
```

The first build produces the library. The second runs a small disclosure example when you start the executable. For an interactive page, [build the ferry](examples/presentations/README.md). For an agent connection, [run the local MCP server](tools/mcp/README.md). See the [build and verification guide](docs/implementation/dev17.md) for exact prerequisites and known limits.

## Try the web examples

The Incan command builds two consumers and writes their pages under each example’s `dist` directory. Only the last two commands require Node.

```sh
./target/bin/pallay examples
node --test tests/browser/*.test.mjs
node tools/serve.mjs
```

Open `http://127.0.0.1:4182/course/` or `http://127.0.0.1:4182/koheesio/`. The examples are independently compiled packages importing `pub::pallay`; their content, composition, state, transitions, bindings and styles are authored in Incan. HTML, CSS and JavaScript are target outputs. No consumer JavaScript or authored Rust is required. Node serves local preview files and runs development tests; static hosting requires no Node application runtime.

Koheesio exercises a 90-run fixture history, task selection, switching runs, graph/list/code perspectives, a task-specific execution table, pane collapse, dock expansion and fixture logs. The course exercises content, progression, disabled controls and disclosure. These are proof consumers, not migrations of the existing products. See [authoring](docs/authoring.md) and [implementation status](docs/implementation/status.md).

## Hosted browser profile

The dev.13 browser package also exposes a hosted projection for Incan applications. A host builds a passive `Experience` with stable node IDs, calls `host_document` for the first page, and returns validated `host_surface` fragments in subsequent `HostReply` records. Forms, multiline fields, lists, embedded JPEGs, and sandboxed same-origin previews use semantic node kinds. Client-side transitions and observation bindings remain on the standalone `lower_web` path. The hosted renderer rejects them to avoid silently discarding their behavior.

The browser driver forwards gestures as `HostEvent` records. A host can return a same-origin `HostRequest` with a typed application payload serialized as JSON. The driver reports the result to the host before refreshing the surface. The host owns session identity, action policy, approval checks, and all writes. Treat every event field as untrusted, including saved view preferences and returned results. Render model text through surface content and attributes. Supply `HostReply.surface` only from the validated renderer.

The hosted driver owns `aria-busy` on the root while events are queued. Applying an intermediate surface keeps the root busy until the last pending event finishes, including any follow-up request and projection.

A host may set `HostReply.on_mount` on the initial document to request one named event when the surface opens. The event also carries any saved preferences, so opening the document does not dispatch a second preferences event. Use this for observation or synchronization on reload. It must never authorize an effect.

For a small attachment, use an input with `type="file"` in a hosted form. Set `accept` to suggest file types. On explicit submission the generated browser driver sends each chosen file's basename and base64 bytes in `HostEvent.files`, keyed by the input ID. It omits those inputs from `values`. The driver limits a submission to 65,536 bytes of file content and omits the files on subsequent request results. A host must check decoded sizes, names and contents itself. The browser filter is a convenience. Avoid retaining files in preferences or forwarding them to unrelated handlers.

The dev.13 profile is historical. The current [hosted tests](tests/test_hosted.incn) import the dev.17 package.

## Existing contract probes

The earlier design laboratory remains as a regression oracle alongside the executable `src/weave/` and `src/targets/` modules. All APIs are development-stage:

- `src/core/surface.incn` exercises target-neutral surface records and a narrow static projection;
- `src/core/experience_contract.incn` preserves the first contract model as a regression oracle;
- `src/core/semantic_model_v2.incn` separates experience state, artifacts, observations, effects, operations, outcomes, capabilities, ports, and target bindings;
- `src/lab/` contains scenario probes whose domain behavior must not be mistaken for Pallay core;
- `tests/` covers the observable contract behavior.

Pallay is authored in Incan. Existing Rust libraries may be consumed through direct Incan interop where appropriate; new authored Rust requires a minimal tracked Incan limitation and remains removable debt.

## Development

Start with [the dev.17 checks](docs/implementation/dev17.md). Keep generated locks intact when building a checkout. When developing the library, update each path consumer deliberately after changing its dependency.

See [AGENTS.md](AGENTS.md) for repository rules and boundaries.

## Acknowledgments

Thank you to **[Cathryn Lavery](https://github.com/cathrynlavery)**, creator of [Diagram Design](https://github.com/cathrynlavery/diagram-design). Her work influenced how Pallay lays out different kinds of diagrams, routes arrows clear of labels and builds legends from what’s actually on the page. See the [diagram gallery](examples/diagram-lab/README.md) for examples.
