# Package fidelity and embedded reference vocabulary

This experiment extends the rich logging reference to Pallay's actual checked library package and an independent `reference_identity` fixture. It preserves the existing document renderer, appearance, search, field inspector and browser transport. The implementation is in Incan; development Python captures source snapshots and prepares route indexes that Incan independently validates.

## Package identity

The compiler-owned library artifact supplies canonical declarations, public namespace members and facade aliases. The package adapter resolves aliases before projecting a canonical page. A public name and its defining declaration are separate facts: root reexports can point to the same declaration, while two declarations named `Note` retain different module-qualified identities. Source offsets remain source locations and do not enter the route identity.

The `reference_identity` fixture exercises renamed exports, two same-named models, a generic `Parcel[T]`, field descriptions and wire aliases, optional defaults, an explicit reference parameter and a dependency-owned `DateTime` field. The adapter preserves the checked `Ref[Note]` type rather than inferring borrowing for ordinary parameters. The producer currently omits the fixture's `mut` parameter marker; the reference explains that missing information instead of presenting absence as an immutable contract. External dependency types are labeled with their checked import target when no documentation destination is configured.

Namespaces and canonical declaration pages remain in the package URL hierarchy. Source and metadata inspectors use `/api/inspect/<package>/...`, avoiding collisions with legitimate modules named `metadata` or `source`. Exact package artifacts and typed indexes are explicit generated resources; links to undeclared downloads are diagnosed, and declared resources must be present in the published files.

## Source and version binding

The development build fingerprints all selected Incan sources and the package manifest before baking or extracting metadata, checks the inventory again afterward, and retains exact snapshots. The runtime adapter validates live bytes, snapshots, artifact bytes and producer identity before publishing. Namespace fragments and their typed package index come from the same active generation; their source digest, metadata digest and version must agree. Request handling does not rerun compilation or adapt the raw compiler metadata.

Shared input files are read and hashed once per assembly, fingerprint or publication check rather than once per generated page. This matters because hundreds of pages legitimately project from one package artifact. The existing before/after generation checks remain active.

## Vocabulary comparison

`examples/reference-spike/reference_typed.incn` constructs the editorial guide using normal typed Incan records. `reference_embedded.incn` passes a bounded embedded vocabulary to an Incan parser. Both configure the real `pallay.document.tree` reference. Publication compares their actual rendered document trees and fails if they differ. The source comparison is available at `/api/authoring/`.

The current experimental clauses are:

```text
reference package.module
summary "A short purpose statement."
guidance "How these pieces fit together."
example "A useful example":
    literal example code
task "A user goal" -> checked::declaration::identity
guide "A guide title" -> /published/guide/
```

The parser owns quoting, clause cardinality, indentation and source-line diagnostics. Task targets resolve through an explicit checked identity-to-route map. Guides must name local routes and then pass normal publication link validation. Example bodies remain literal display content, not executable expressions. The same renderer consumes both authoring alternatives; the vocabulary has no separate presentation or interaction implementation.

This is an embedded string vocabulary inside Incan source, not compiler-native import-activated syntax. The prepared toolchain's manifest rejects the provisional `[vocab].source` entry with `unknown field source, expected crate`; inspected examples use Rust companions. Current RFC 081 specifies Incan-authored desugarers, but that source-owned entry point has not been established on this prepared compiler. The probe does not prove that every possible Incan/Rust-interop route is impossible. No Rust companion was authored to hide this open boundary.

## Producer discrepancy

Direct `incan tools metadata api` fails on the reduced Rust-backed Markdown Result call even though the same library successfully bakes and contains checked API metadata. The reduced fixture and upstream report are [Incan issue 2413](https://github.com/encero-systems/incan/issues/2413). This spike consumes the checked baked library artifact with explicit source binding; it does not claim to repair the metadata CLI. The known imported-default list-emission issue is handled by an explicitly typed list in Incan. Normal web-consumer delivery remains separately subject to the existing Incan issue 2241 workaround.

## Evidence and decision

Focused contracts, actual package coverage, link checks, vocabulary equivalence, request timings and browser behavior are recorded in the task's ignored `target/api-package-spike/` evidence and the root design QA record. The package and fixture retain their exact input artifacts for independent inspection.

Keep canonical identity separate from public spelling, source-bound generations, explicit unsupported information and the shared typed configuration. Keep ordinary Incan constructors as the complete authoring path. Treat the embedded vocabulary as an ergonomic candidate to edit and compare, with compiler-native authoring still open. Neither syntax nor API is frozen by this spike.
