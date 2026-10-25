# Spike 1: checked API reference

**Date:** 24 October 2026. **Technical result:** implemented and exercised against the real documentation consumer. **Authoring decision:** proposed keep; maintainer walkthrough and visual review remain open. This does not freeze an API or complete the Pallay spike series.

## Question and result

Can compiler-checked metadata become a rich Pallay reference without a second source parser or a separate site generator? The leaf-module experiment answers yes for its explicitly supported subset. The real `src/core/surface.incn` produces 37 schema-2 declarations spanning models, enums and functions. All 37 checked identities and member lists survive into the typed artifact and the rendered page.

Open `/api/surface/` in the native docs preview. `/api/surface/artifact.json` contains the typed artifact and exact retained metadata. Navigation, headings, direct local type links, search, static output and development receipts use the existing documentation pipeline. The Incan Book remains in the same consumer.

## What was authored

`src/reference/records.incn` defines experimental Incan reference records. `src/reference/compiler.incn` validates the supported metadata subset. `src/reference/presentation.incn` composes structured document nodes. The public functions are `compile_api_reference` and `reference_page`.

The consumer composition is ordinary Incan: read checked input and its producer manifest, compile the reference artifact, project a document, then supply a source-bound `DocsPage` to `load_docs`. The new `prepared` profile lets typed content share the documentation policies without first becoming generated Markdown. No consumer JavaScript, authored Rust or Python runtime is added. Shell invokes the existing compiler; Python checks development evidence.

The source/metadata digests and compiler identity remain inspectable. Compiler anchor IDs supply declaration identity. Source spans are displayed as offsets, without guessing line numbers. Default presence is displayed without inventing unavailable default expressions. Model/enum documentation remains visible rather than being lost through the thinner compiler Markdown export.

## Evidence

- `INCAN=<prepared compiler> bash tools/docs-site test`: **19 passed**, including seven new API/prepared-page contracts and the 12 existing Markdown/book contracts. Tests import through `pub::pallay` from the neutral package consumer.
- `python3 tools/docs-api-qa.py`: all 37 identities and member lists; exact raw metadata and source digests; typed artifact; direct type links; search; static/live article parity; stale metadata rejection, preserved generation and recovery. The probe restores the exact bytes of its task-owned generated input in a `finally` block.
- `python3 tools/docs-site-qa.py`: integrated publication hashes, routes, anchors, search, assets, diagrams and static/live content checks passed.
- `python3 tools/docs-book-qa.py`: original book sources unchanged; all 14 book pages, chapter links, snippets and learning components passed the HTTP checks. Browser interaction is not established by this runner.
- `python3 tools/docs-preview-refresh-qa.py`: changed sources/assets, unchanged timestamps, concurrent requests, invalid edits, recovery and source removal passed. The original input generation was restored after the task-owned fixtures were removed.
- Three unchanged API requests measured **119–121 ms** locally. An unchanged book request measured about **122 ms**. These are local measurements, not universal latency guarantees.
- The changed-source refresh probe measured **10.17 seconds**. It rebuilds the full corpus; page-granular incremental rebuilding is still open. No claim is made that this cost was introduced by the API adapter, because a matched before/after baseline was not collected.

Regenerable evidence is under `examples/docs-site/target/api-evidence/http-qa.json`, `target/qa-receipt.json`, `target/book-evidence/http-qa.json` and `target/refresh-qa-receipt.json`, relative to `examples/docs-site`. These contain exact publication identities and measurements for their runs. Adding this note changes the documentation corpus, so a prior receipt identifies its own earlier publication rather than automatically attesting this note.

The initial integrated build contained 45 pages before this evidence note was added. One existing diagnostic remains: the root README links to an unpublished `AGENTS.md`. It is not an API-reference omission. Unrelated pre-existing whitespace in the positioning documents was left untouched.

## Problems encountered and ownership

The neutral consumer exposed the empty-list import emission problem described by [Incan issue 2010](https://github.com/encero-systems/incan/issues/2010). That issue is closed; this observation concerns the prepared compiler at commit `5804cb5766552d73cef839c46e51bdd8c0150736`, version `0.6.0-dev.6`, not a claim about current upstream HEAD. Explicitly importing `MarkdownFence` and typing the empty list preserves the contract and passes the test. No new issue or Rust workaround was needed.

The normal library/test path passed. Web-consumer delivery still encounters [Incan issue 2241](https://github.com/encero-systems/incan/issues/2241), so the preview uses the already documented generated-Cargo fallback with unchanged generated Rust. This is development preview evidence, not normal Oven release acceptance.

Automated browser inspection was blocked by the browser URL policy while attaching to an existing error tab. No alternate browser automation was used to bypass that block. There is no new screenshot or desktop/mobile visual acceptance claim for this spike. The page is available for direct maintainer review.

## Limits and decision

This is a leaf reference, not full package/facade documentation. Export aliases and public namespace projection, additional declaration/type kinds, nonempty unsupported features, scoped docstring headings and nested/cross-package type links remain open. The adapter rejects unsupported inputs rather than issuing a complete-looking partial reference. It retains exact producer metadata for facts beyond the current presentation.

The wrapper extracts checked metadata during the build. An Incan source edit requires rerunning `tools/docs-site`; unchanged requests do not run the compiler. A source or metadata provenance mismatch fails the refresh and leaves the last complete generation active. Markdown edits retain the normal live-refresh behavior.

**Proposed keep:** compiler-owned checked facts, an inspectable Incan reference artifact, shared documentation assembly and explicit unsupported diagnostics. **Revisit:** the ergonomics of `prepared` pages and provenance boilerplate when comparing authoring alternatives in spike 3. **Next technical experiment:** package identity and reference fidelity in spike 2. These documentation-profile results do not establish Consequence, native/Omerus projection or complete governed authoring.
