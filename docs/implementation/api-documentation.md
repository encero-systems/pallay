# API documentation from Incan

Pallay should render API references from compiler-checked metadata. Declarations, signatures, types and docstrings remain owned by Incan; Pallay owns their documentation presentation, navigation and search integration. A second source parser in Pallay would duplicate compiler semantics and lose package/export information.

## Verified starting point

The prepared Incan `0.6.0-dev.6` compiler exposes both of these commands:

```bash
incan tools metadata api src/core/surface.incn --format json
incan tools metadata api src/core/surface.incn --format markdown
```

Both commands ran successfully against Pallay's actual `src/core/surface.incn` on 24 October 2026. The JSON sample contains one module and 37 public declarations. It includes declaration kinds, docstrings, structured docstring sections, field/type information, enum variants, and declaration anchors with source spans. This is evidence for this module and compiler, not a claim of complete coverage of every current language feature.

The current Markdown renderer produces a much thinner reference: declaration headings and signatures, without the model/enum prose and details present in this JSON sample. Feeding only that Markdown to Pallay would discard useful information.

The single-file sample labels its entry module `surface`. A package reference needs package-level metadata and its materialized public namespaces, rather than treating this leaf-module sample as the final qualified identity scheme. Export aliases and public re-exports must link to the checked declaration they expose.

## Experimental implementation

The first adapter is in `src/reference/`: checked JSON becomes a typed `ApiReference` before projecting into the existing documentation nodes. The freshly extracted sample uses schema 2. Models, fieldless enums and normal-parameter functions with Named/Applied types are supported. Unsupported schemas, declaration kinds and nonempty unsupported features fail explicitly rather than silently producing an incomplete reference. Exact metadata remains in the artifact for independent inspection.

`reference_page` supplies structured content, headings and searchable text. A source-bound `DocsPage` joins `load_docs` using the `prepared` source profile, with the same navigation, table of contents, search and publication policies as authored Markdown. The actual consumer exposes `/api/surface/` and `/api/surface/artifact.json`. Compiler identity, source and metadata digests participate in the build evidence. Incan source edits require a new metadata extraction through the build wrapper; unchanged requests reuse the publication. Documented user code is never executed.

The current slice uses the real Pallay surface module. Package facades, export aliases, additional type/declaration shapes and scoped docstring headings remain follow-up experiments. Direct local type references link to checked anchors; nested and cross-package type links are not yet projected. Default presence is shown without inventing a default expression. Source locations are shown as offsets rather than guessed line numbers. Generated artifacts stay under ignored target directories. The adapter and presentation remain Incan-authored; shell invokes the metadata producer and Python only verifies development evidence.

## Boundaries

The [API metadata inventory](authoring-spikes/api-metadata-inventory.md) captures additional real Pallay and prepared-stdlib surfaces, extraction failures, and a reader-oriented presentation hierarchy. Following maintainer clarification, the intended structured annotation source is `std.registry`: compiler-checked descriptors associated with declarations through `@describe`, or explicit entries for compilation units/packages. The earlier IncQL custom-decorator investigation remains supplementary. Joining checked registry subject identities to API declarations still needs executable proof with a matching compiler. The inventory distinguishes checked JSON from source-only observations and reduced-fixture evidence. Receiver mutability is available; a complete borrowing or effect contract is not established by these samples.

RFC 048 defines checked metadata, and Incan's RFC 082 describes the broader checked-documentation direction. RFC 082 is still marked Draft in the inspected checkout; the proposed `incan docs` command family must not be described as delivered on the strength of that document. The verified entry point above is `incan tools metadata api`.

The earlier JSON/Markdown investigation samples remain under `target/book-evidence/`; the builder now writes fresh inputs under the repository's ignored `target/api-inputs/`. Neither those samples nor this leaf-reference implementation establishes package-wide extraction and docstring-validation parity. The records are experimental and the spike series remains open for authoring changes.
