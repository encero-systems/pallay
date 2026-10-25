# Checked API reference spike

This experimental Incan module adapts compiler-checked schema-2 JSON into an `ApiReference`, then projects that artifact into the existing documentation tree. It does not parse Incan source, inspect generated Rust, execute examples or replace the compiler's type/docstring rules.

`compile_api_reference` requires the exact metadata bytes and declared producer/source provenance. It currently accepts one module containing models, fieldless enums and functions with normal parameters and Named/Applied types. Nonempty methods, type parameters, decorators and variant aliases are rejected. Other declaration kinds and type constructors are rejected. Package exports and public namespaces remain preserved in `raw_metadata` but are not materialized as package-reference pages in this spike.

Fields and parameters retain their checked types, descriptions and whether a default exists. The producer does not supply default expression values in this sample; the UI says so instead of inventing them. Model/enum prose is retained, and the exact compiler anchor supplies the document identity. Source spans remain offsets, not line numbers. Signatures are presentation derived from the supported checked facts; the retained metadata is available for independent inspection.

`reference_page` produces a `MarkdownPage` containing structured nodes, headings and search text. Declaration prose uses the safe Markdown adapter; member descriptions are escaped text. Docstring headings currently fail explicitly because scoped heading anchors have not been implemented. Type links cover direct references to declarations in the same module; nested applied types and cross-package links remain future work.

To publish alongside authored Markdown, declare a `DocsSource(profile="prepared")`, supply its `DocsPage` through `load_docs(..., prepared=...)`, and bind that page's digest to its exact disk input. The existing route checks, document safety, local links, search and input/output receipts apply. See `examples/docs-site/src/catalog.incn` for the working composition.

The records are experimental public types, not a stable Pallay authoring vocabulary or complete governed-experience contract. Successful documentation projection does not establish consequence, native/Omerus or full package-reference support.

## Shared registry reference requirements

[S0 package API reference requirements](../../docs/implementation/api-reference-s0-requirements.md) lays out the proposed compiler/incan.pub/Pallay boundary, rich documentation and calling-authority requirements, missing-data states, and 24 fixture specifications. It is a joint review input for [incan.pub issue 5](https://github.com/encero-systems/incan.pub/issues/5), not a frozen wire schema or a claim that the spike records already satisfy the production contract.
