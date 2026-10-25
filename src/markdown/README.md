# src/markdown

Experimental Markdown content and documentation-site profile, authored in Incan.

`parse_markdown` returns a `MarkdownPage` containing structured `DocumentNode` content, metadata, headings, searchable text and diagnostics. The private standards adapter calls pinned `markdown = 1.0.0` through `rust::` interop; no authored Rust implementation is added. Its current HTML-node bridge does not preserve Markdown source positions.

Incan owns flat frontmatter policy, heading anchors, declared snippets, callouts, native collapsible blocks, content tabs and lexical code highlighting. `MarkdownFence` accepts an arbitrary language name, exact source and a validated document node supplied by an Incan renderer. Changing or replacing the standards parser does not require public Rust AST types or moving custom rendering into the dependency.

`load_docs` assembles declared sources, excludes drafts, resolves page links and assets, and reports broken links and anchors. Recursive link resolution uses a compact path/anchor index so it does not copy the complete document corpus for every node. `search_docs` ranks matching documents. `docs_files` and `publish_docs` produce the static site, JSON index and a development input/output hash receipt. The receipt is not a signed release or a complete toolchain attestation, and publication is not atomic.

`publish_docs` validates generated-file paths and asset routes together before creating or changing output. Paths must be nonempty canonical relative paths, without dot segments, empty segments, segments ending in a dot or space, backslashes, line breaks, tabs, colons, query strings or fragments. Names are compared without case; duplicates, file/directory prefix conflicts and the root `receipt.json` path (including descendants) are rejected. A nested name such as `guide/receipt.json` remains ordinary content. Callers still own the destination directory: this is lexical validation, not a filesystem sandbox, and IO failures can leave partial output. Prefer a fresh staging directory.

`highlight_code(source, language)` is available from the public facade. It returns lossless lexical color spans for supported language names and plain text for unknown names. Rendering escapes the text as HTML; highlighting does not validate syntax or establish semantic correctness.

The real consumer is `examples/docs-site`; run `tools/docs-site` with the compatible prepared compiler. `tools/docs-site test` exercises the public facade in a neutral consumer. `tools/docs-site-qa.py` checks the published corpus and running Incan preview.

Current limits include a deliberately flat frontmatter profile rather than full YAML; no general raw-HTML Markdown fidelity; no source-position AST; limited extension nesting; lexical rather than semantic highlighting; no browser-only offline query search; and no cross-page tab/theme persistence. The standard parser's conformance does not establish conformance of the entire extension preprocessor. See `docs/documentation/` for authoring examples and the remaining Material capability target.

`DocsSource` can declare a separate source `root`, an explicit compatibility `profile`, and an HTTPS `reference_base` for links outside its selected corpus. The Incan Book consumer opts into `profile="incan-book"`; the default remains strict about raw HTML. This profile recognizes the book's specific component wrappers, parses learning-panel Markdown, lowers progress to native progress elements, and expands declared code snippets with optional code titles. It does not execute imported site scripts or implement arbitrary `md_in_html` compatibility. External-root image assets are not part of this book compatibility corpus.

`profile="prepared"` accepts a source-bound `DocsPage` through `load_docs`'s `prepared` argument. Its origin and digest must match the declared disk input, and its tree passes the same safety and link policies before joining navigation, search and publication. This lets checked API references share the documentation pipeline without first flattening their typed content into generated Markdown. A missing or stale prepared document fails the build.
