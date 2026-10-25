# Package fidelity and reference vocabulary experiment

## Goal

Render Pallay's real public package with checked identities, reexports and cross-module links. Compare a bounded reference configuration authored with typed Incan constructors against an Incan-implemented embedded vocabulary that produces the same typed configuration and document. Keep the existing logging reference and settled appearance.

## Pattern and capability intake

The existing `src/reference/catalog_compiler.incn`, `catalog_presentation.incn` and `examples/docs-site/src/api_catalog.incn` govern adaptation, document composition and publication. Compiler-owned schema-2 metadata remains authoritative; a package index must preserve canonical declaration identity separately from each exposed name and namespace. No second Incan source parser is introduced.

The prepared compiler's baked `target/lib/pallay.incnlib` contains checked API metadata for the real package. Direct `tools metadata api .` currently rejects the existing Rust-backed Markdown call, while the library build accepts it. Reduce and track that discrepancy; consume the checked library artifact with a fresh source/producer manifest rather than repairing facts in development Python.

The inspected toolchain exposes `[vocab].crate` and Rust companion examples. The current RFC 081 text requires Incan-authored desugarers, but a matching executable authoring path has not been found. Probe that boundary explicitly. This experiment may exercise an embedded string vocabulary parsed in Incan; it must not present that as compiler-native import-activated syntax or freeze a language extension. No new authored Rust is planned.

## Red, green, refine

1. Add focused Incan contracts for canonical identity/reexport resolution, dangling or cyclic references, duplicate names, supported type shapes and useful vocabulary diagnostics. Keep fixture packages independent of production source.
2. Compile a typed package index from the compiler artifact; project namespace catalogs and canonical declaration pages through the existing rich renderer. Preserve unknown facts visibly, reject unsupported exposed shapes and retain the original artifact.
3. Add typed and embedded-vocabulary guide examples for the same package namespace. Compare their rendered documents and expose both source files for a maintainer walkthrough. Test malformed clauses and unresolved API identities.
4. Publish through the existing documentation consumer, verify actual links, filters, source/metadata inspection and page behavior, then record keep/revise/drop recommendations and the compiler-native vocabulary gap.

## Files and boundaries

New package records/adapter and reference-authoring modules belong under `src/reference/`. New consumer integration belongs under `examples/docs-site/src/`; fixture packages and authoring alternatives belong under `examples/reference-spike/`. Extend `tests/test_api_reference.incn` and the existing focused test discovery. Development orchestration remains in `tools/docs-site`; application semantics and presentation remain Incan-authored.

## Documentation and code docs

Document the actual package/alias coverage, producer omissions, source-binding rules and the vocabulary's precise ownership. Use US English in new user-facing copy. Public Incan items receive docstrings. No authored Rust or rustdocs are planned. This spike does not change RFC status or claim normal release delivery.

## Acceptance contract

Exercise the real facade, module aliases, same-named declarations, dependency-owned type references, default availability, generic/borrowed signatures and version/source consistency where the compiler exposes them. Every public namespace member must resolve or produce an explicit diagnostic. The typed and vocabulary candidates must produce equivalent configuration/rendering. Compiler-native vocabulary loading is a separately reported capability probe. Browser/static delivery use the existing transport; no new host or domain-authority claim is made.

## Gate

Use the prepared compiler at `tmp/koheesio-native/incan-demo-toolchain/target/debug/incan`, with its matching Rust 1.98.0 toolchain. These are task-local commands, not release acceptance.

| Gate | Command |
| --- | --- |
| Identity | `incan --version` plus executable/source digests |
| Direct metadata discrepancy | `incan tools metadata api examples/reference-spike/repros/rust-metadata --format json` |
| Library metadata | `incan oven bake --project .` |
| Focused contracts | `INCAN=<prepared compiler> bash tools/docs-site test` |
| Fixture API | `incan tools metadata api examples/reference-spike/identity --format json` |
| Actual render | Existing `tools/docs-site` invocation with the documented generated-Cargo preview fallback and unchanged generated Rust |
| Runtime acceptance | Package/member/link coverage checks plus browser search, field selection, source inspection and authoring comparison |

## Success criteria

- [ ] The real package is browsable with canonical identities and exposed namespace relationships.
- [ ] Alias/name collisions and unsupported references cannot silently produce incorrect links.
- [ ] Source and API version/provenance agree; unknown metadata remains explicit.
- [ ] Two actual Incan authoring files produce equivalent reference content.
- [ ] Vocabulary diagnostics identify the source line and invalid clause/reference.
- [ ] The compiler-native vocabulary probe and normal delivery limitation are reported separately.
