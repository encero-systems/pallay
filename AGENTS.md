# Agent Instructions for Pallay

<!-- Link references -->

[incan-repo]: https://github.com/dannys-code-corner/incan-programming-language
[incan-agents]: https://github.com/dannys-code-corner/incan-programming-language/blob/main/AGENTS.md
[incan-contributing]: https://github.com/dannys-code-corner/incan-programming-language/blob/main/CONTRIBUTING.md
[incql-repo]: https://github.com/dannys-code-corner/IncQL
[omerus-repo]: https://github.com/encero-systems/omerus
[readme]: README.md
[roadmap]: docs/roadmap.md
[architecture]: docs/architecture/
[rfcs-index]: docs/rfcs/README.md
[rfc-template]: docs/rfcs/TEMPLATE.md
[rfcs-dir]: docs/rfcs/
[whitepapers]: docs/whitepapers/
[research-dir]: __research__/
[src-dir]: src/
[examples-dir]: examples/
[tests-dir]: tests/

**Pallay** is the Incan-native authored-experience system. Its Weave engine composes Surface, Consequence, and Binding into a target-lowerable experience. Pallay v0.1 is scenario-broad and target-narrow: static publication, interactive browser, and native desktop/Omerus profiles must together prove the complete model. Documentation is a flagship profile and dogfooding surface, not Pallay's product identity.

**Omerus** is Pallay's companion library for interactive runtime mechanics. Pallay owns authored experience and lowering policy. Omerus may own reusable render/update loops, event and state-delivery mechanisms, host bindings, target packaging, platform accessibility/input hooks, and runtime evidence. Omerus must not own Pallay's semantic state, action, appearance, accessibility intent, or governed interaction meaning.

This repository holds Pallay RFCs, architecture decisions, whitepapers, examples, and Pallay source code. Directional research is local and ignored under `__research__/`; normative rules must be present in public RFCs. Pallay should be built in Incan, with Incan, and for Incan. For compiler implementation, Rust compiler conventions, and full Incan toolchain rules, use **[Incan `AGENTS.md`][incan-agents]** and **[Incan `CONTRIBUTING.md`][incan-contributing]**.

> **CRITICAL — THE USER DECIDES WHAT IS RELEVANT.** Scope, PR boundaries, and which files belong on a branch are the maintainer's call, not the agent's. Do not dismiss work as noise or hygiene to remove or revert it. Ask when in doubt.
>
> **FORBIDDEN without explicit user approval that quotes the exact paths or commands:** anything that overwrites or deletes uncommitted work, including `git checkout -- <path>`, `git restore <path>`, `git clean`, `git reset --hard`, `stash drop`, or equivalent. If something should be split, reverted, or omitted from a PR, say so and ask; do not run destructive git operations on your own initiative.

## Key references

| Topic | Location |
| --- | --- |
| Project overview | [README.md][readme] |
| Roadmap | [docs/roadmap.md][roadmap] |
| Architecture notes | [docs/architecture/][architecture] |
| Normative Pallay design | [docs/rfcs/][rfcs-dir] |
| RFC index and process | [docs/rfcs/README.md][rfcs-index] |
| RFC template | [docs/rfcs/TEMPLATE.md][rfc-template] |
| Whitepapers | [docs/whitepapers/][whitepapers] |
| Research notes | [__research__/][research-dir] |
| Incan agent rules | [Incan `AGENTS.md`][incan-agents] |
| IncQL precedent | [IncQL repository][incql-repo] |
| Omerus companion | [Omerus repository][omerus-repo] |

## What belongs where

| Change | Primary location |
| --- | --- |
| Normative Pallay design | [docs/rfcs/][rfcs-dir] |
| Architecture synthesis and decision records | [docs/architecture/][architecture] |
| Directional research and prior-art notes | [__research__/][research-dir] |
| Whitepaper/positioning material | [docs/whitepapers/][whitepapers] |
| Pallay implementation source | [src/][src-dir] |
| Examples and fixtures | [examples/][examples-dir], [tests/][tests-dir] |

Normative behavior belongs in RFCs. Research is allowed to inform RFCs, but RFCs must not defer normative behavior to research notes or internal-only files. If an external reader needs a rule, the rule belongs in an RFC or public docs.

## Architecture constraints

### Incan-first surface model

Pallay user-facing concepts should be expressed in Pallay/Incan terms wherever possible:

- authoring models
- surface declarations
- section/component declarations
- graph artifacts
- diagnostics
- validation policy
- publication profiles
- extension contracts
- public APIs

### Python/MkDocs tools are references only

Pallay should not bridge to the existing Python/MkDocs runtime as its native architecture.

The rule is:

```text
Python/MkDocs ecosystem tools are compatibility references, not runtime dependencies.
```

This applies to Python Markdown, PyMdown Extensions, MkDocs, MkDocs Material, Pygments, `mkdocs-gen-files`, and `mike`.

### Incan owns implementation and semantics

Use existing Rust crates directly through Incan `rust::` interop when they provide a useful substrate. New authored Rust is not allowed merely because it is easier, familiar, lower-level, or convenient.

If required behavior cannot be expressed in Incan:

- reduce the gap to a minimal reproducer;
- file or link an Incan issue, RFC, or backlog item;
- document why direct `rust::` imports are insufficient;
- introduce only the smallest bridge tied to that issue;
- mark the bridge as removable debt and cover the boundary with focused tests.

```text
If there is no tracked Incan limitation, there is no new authored Rust.
```

Pallay/Incan must own authoring syntax, artifacts, defaults, validation, diagnostics, presentation meaning, accessibility intent, target capability negotiation, and lowering policy. A parser, highlighter, renderer, Omerus target, or other substrate may supply mechanisms through a narrow typed boundary; it must not become a second source of UI/UX semantics.

## Docs and RFC governance

- RFCs are moment-in-time design records, not implementation journals.
- RFC drafting must start from the north-star end state. Do not default to shrinking scope into the smallest possible patch unless the maintainer asks for rollout planning.
- Research notes are directional and local by default. They can motivate RFCs but should not be normative.
- Architecture notes summarize boundaries and decisions. They do not replace RFCs.
- If implementation teaches something new, either fix the code to match the RFC, open follow-up issues, update ordinary docs, or write a deliberate follow-on RFC.
- Do not rewrite accepted RFCs into progress logs or current-state implementation notes.

## Markdown style

- When generating or editing Markdown prose, do not hard-wrap paragraphs to artificial line lengths. Use natural paragraph lines unless Markdown structure itself requires line breaks, because WYSIWYG editors can mishandle arbitrarily wrapped prose and arbitrary wrapping creates noisy diffs.
- Use headings aggressively enough that long documents remain navigable.
- Prefer reference-style links for heavily linked Markdown documents, with targets collected near the bottom under a `<!-- References -->` comment.
- Use inline links when a document has only a few links or when a URL must remain literal.
- Keep tables compact and structural. Do not use tables as a substitute for explaining decisions.

## RFC style

- Use [docs/rfcs/TEMPLATE.md][rfc-template] for new RFCs.
- Keep RFC numbers stable. Do not renumber existing RFCs without explicit maintainer approval.
- Use normative language consistently: `must`, `should`, `may`, `must not`, `should not`.
- Include `Related`, `Issue`, `RFC PR`, `Parent issue`, `Written against`, and `Shipped in` metadata.
- Umbrella RFCs may define child RFCs and issue hierarchy.
- Child RFCs should name their umbrella in `Related`.
- RFCs should be externally readable. Avoid relying on local research paths for essential context.

## General workflow

1. Prefer working from an explicit issue/RFC when one exists.
2. If scope is unclear, ask before creating unrelated artifacts.
3. Keep research, architecture, and RFCs separate.
4. Do not run validation/test commands unless the maintainer asks for verification.
5. Do not use destructive git commands without explicit approval.
6. If code changes are introduced later, follow the local package gate once it exists.

## Common commands

The package scaffold is Incan-native. Use the local `incan` binary on `PATH` when available, or the workspace compiler binary when working in this monorepo-style checkout.

| Command | Purpose |
| --- | --- |
| `incan init --name pallay --description "Incan-native surface system" --license Apache-2.0 -y .` | Initialize the package manifest in an existing checkout |
| `oven build src/main.incn target/bin --locked` followed by `./target/bin/pallay` | Run the minimal package entrypoint |
| `oven build src/lib.incn --locked` | Build the package library once `src/lib.incn` exists |
| [dev.17 consumer tests](docs/implementation/dev17.md) | Run package tests once tests exist |

## Source conventions

Use US English consistently in authored prose, UI copy, docstrings, examples, and public identifiers (for example, `Catalog`, `color`, `recognized`, and `labeled`). Preserve exact third-party API names, legal text, and quotations.

The source tree is still early. Until implementation conventions are settled:

- Keep user-facing Pallay concepts in Incan/Pallay source where feasible.
- Keep backend interop boundaries explicit and documented.
- Add tests/fixtures for observable behavior once behavior is implemented.
- Do not silently invent syntax outside the RFC process.
- Do not make JavaScript, React, Next.js, Python, or Rust crate APIs the user-facing Pallay model.

### Test style contract

Every `def test_*` function in `tests/*.incn` must include explicit section markers:

- `# -- Arrange --`
- `# -- Act --`
- `# -- Assert --`

Combined markers are allowed when compactness is warranted, for example `# -- Act & Assert --`, as long as all three dimensions are present in the test body.

Keep compile-shape tests explicit. If runtime assertions are not meaningful, still include an `Assert` section with a compile-shape assertion or comment so intent is unambiguous.

## PR checklist

- [ ] Scope matches the issue/RFC or maintainer request.
- [ ] Normative behavior is captured in RFCs, not research-only notes.
- [ ] Architecture changes update [docs/architecture/][architecture] if needed.
- [ ] Markdown prose is not artificially hard-wrapped.
- [ ] No Python/MkDocs runtime bridge is introduced.
- [ ] Direct `rust::` interop, if used, consumes an existing crate behind a Pallay-owned artifact boundary.
- [ ] New authored Rust, if any, links a minimal tracked Incan limitation and is explicitly removable debt.
- [ ] Interactive target work preserves the Pallay/Omerus ownership boundary.
- [ ] Tests added or updated for observable behavior once implementation code exists, using the Arrange/Act/Assert markers.
- [ ] User-facing docs are updated for visible behavior changes.
- [ ] Validation was run only if requested or required by the agreed workflow.
