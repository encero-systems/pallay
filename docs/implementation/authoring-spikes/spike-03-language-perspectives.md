# One API, two authoring perspectives

This spike puts real Rust-defined Incan language-kernel APIs and Incan-defined Pallay records into one shared reference artifact. Open the [Incan perspective](/api/coexistence/incan/) or the [Rust perspective](/api/coexistence/rust/). Descriptions, declaration identities, fields, aliases, defaults, parameter passing, and explicit lifetimes belong to the shared artifact. Changing perspective changes presentation rather than documentation ownership.

## Try it

- [Resolve a numeric spelling](/api/coexistence/incan/from_str/): the input is a shared borrow in both perspectives.
- [Inspect a static return](/api/coexistence/rust/as_str/): the explicit `'static` lifetime remains visible in either perspective.
- [Inspect a Rust-defined record](/api/coexistence/incan/RustFunctionSig/): real fields from the compiler's Rust inspection model.
- [Inspect an Incan-defined record](/api/coexistence/rust/CatalogMember/): defaults and field metadata retain their Incan source semantics in the Rust presentation.

The existing module grouping, search, declaration filters, type links, row inspection, and source views are reused. A source link always opens the authored source, irrespective of the selected perspective. The source-language label reports provenance, not a restriction on which language may consume the API.

## Backend prior art

Incan's backend separates checked declaration identity, semantic type and ownership shape, and emitted Rust tokens. `incan_ir::IrType` and `Ownership` carry facts independently of their output spelling; `incan_emit` projects those types to Rust. The stable-identity implementation also separates identity from content digests, spans, and display formatting. This reference spike follows those boundaries, without using generated Rust as a replacement source API.

Pallay's `ContractType` preserves nominal identity, generic arguments, references, mutability, and explicit lifetimes. `ReferenceContract` owns shared declarations. Producer adapters consume checked Incan metadata or versioned Rustdoc JSON; a separate projection feeds the existing catalog renderer. Rustdoc snapshot-local item IDs resolve through that snapshot's path table and do not become persistent declaration IDs. Equal short names are not evidence of a shared declaration.

## Producer and scope boundaries

Rust input is captured from the real `incan_lang` crate through the installed nightly Rustdoc toolchain. The adapter currently accepts JSON format 61 and rejects unsupported versions. Captured source bytes, workspace and crate manifests, lockfile, producer identity, and metadata digest participate in publication invalidation. Normal page requests reuse prepared output; they do not invoke Rustdoc. Incan records come from Pallay's existing checked `.incnlib` package and source snapshots.

This is a selected-surface experiment, not complete Rust package documentation. It projects ten declarations: public record fields, four functions, and two fieldless enums. Methods, trait implementations, generic declarations, conditional availability, deprecations, and additional attributes remain in the retained producer artifacts and are not claimed as projected coverage. Unsupported selected types or declaration shapes fail explicitly.

The language signatures are reference presentations. They do not establish a stable Rust ABI for generated Incan code, nor prove every displayed cross-language import, constructor, or borrowing adaptation. In particular, an Incan function's Rust parameter ABI must come from compiler-owned passing facts, not from translating `str` to `String` or `&str`. This spike therefore selects Incan records rather than inventing Rust function ABIs. The sequence notation used for Rust slices is descriptive; broader copyable Incan signatures need checker-backed projection evidence.

The next step is compiler-backed signature and import evidence in both directions, followed by method/trait and generic coverage. Wrappers that change the contract remain distinct declarations. Documentation authoring and semantic interpretation remain Incan; Rustdoc supplies producer data and existing browser target mechanisms supply input handling.
