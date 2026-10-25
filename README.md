# Pallay

![Pallay woven mark](docs/brand/pallay-woven-mark-direction.png)

**Pallay is the Incan-native authored-experience system.** It lets an author construct an interface and state what must remain true when that interface observes or acts on the world.

Pallay's composition engine is **Weave**:

```text
Surface       what is constructed and experienced
Consequence   what must remain semantically true
Binding       how the two are connected
```

A woven experience can be validated and lowered to different targets without silently losing its declared accessibility, authority, state, privacy, provenance, temporal, relationship, or recovery requirements.

## Status

Pallay now has an executable Incan authoring library and static/browser lowering foundation. The package version is `0.1.0-dev.0`; the product and Roadmap refer to the intended release line as **Pallay 0.1**. The public facade supports typed Surface composition, state transitions, bindings, validation, an Incan reference reducer, target plans and development publication receipts. Independent course and Koheesio consumer packages exercise the import boundary. Existing semantic probes, architecture decisions and the broader v0.1 Roadmap remain in place. It does not yet implement the complete v0.1 target family or claim production readiness.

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
| [Brand direction](docs/brand/README.md) | Selected woven identity and product/docs directions |

## Build and try the executable consumers

```console
PALLAY_INCAN=incan tools/build-examples
node --test tests/browser/*.test.mjs
node tools/serve.mjs
```

Open `http://127.0.0.1:4182/course/` or `http://127.0.0.1:4182/koheesio/`. The examples are independently compiled packages importing `pub::pallay`; their content, composition, state, transitions, bindings and styles are authored in Incan. HTML, CSS and JavaScript are target outputs. No consumer JavaScript or authored Rust is required. Node serves local preview files and runs development tests; static hosting requires no Node application runtime.

Koheesio exercises a 90-run fixture history, task selection, switching runs, graph/list/code perspectives, a task-specific execution table, pane collapse, dock expansion and fixture logs. The course exercises content, progression, disabled controls and disclosure. These are proof consumers, not migrations of the existing products. See [authoring](docs/authoring.md) and [implementation status](docs/implementation/status.md).

## Existing contract probes

The earlier design laboratory remains as a regression oracle alongside the executable `src/weave/` and `src/targets/` modules. All APIs are development-stage:

- `src/core/surface.incn` exercises target-neutral surface records and a narrow static projection;
- `src/core/experience_contract.incn` preserves the first contract model as a regression oracle;
- `src/core/semantic_model_v2.incn` separates experience state, artifacts, observations, effects, operations, outcomes, capabilities, ports, and target bindings;
- `src/lab/` contains scenario probes whose domain behavior must not be mistaken for Pallay core;
- `tests/` covers the observable contract behavior.

Pallay is authored in Incan. Existing Rust libraries may be consumed through direct Incan interop where appropriate; new authored Rust requires a minimal tracked Incan limitation and remains removable debt.

## Development

With a compatible Incan toolchain:

```console
incan oven bake --project .
incan build --lib --locked
incan test tests --locked
incan run src/main.incn --locked
```

See [AGENTS.md](AGENTS.md) for repository rules and boundaries.
