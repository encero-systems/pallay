# Optional Mermaid browser adapter

The Markdown adapter can retain Mermaid diagrams as declared browser work. This is opt-in: unconfigured Mermaid still produces its existing source-only diagnostic, and strict documentation builds still reject unresolved diagnostics. Exact caller-supplied `MarkdownFence` results take precedence and continue matching the original fence text.

`admit_mermaid_browser(runtime, license, mount="/", includes=[])` accepts the pinned Mermaid11.16.0 bundle and its MIT notice. It reads their bytes and rejects different hashes. Supply `BuildInput` entries for diagram includes, with names matching `parse_markdown`'s snippet keys. Admission keeps raw-byte and decoded-text hashes separate. The production path does not invoke Node or Python.

Pass the resulting value as `mermaid=Some(renderer)` to `parse_markdown` or `load_docs`. Book-profile includes retain their existing syntax. Each `DeferredDiagram` records the original logical fence body, expanded text, included input hashes, renderer/configuration/mechanism identities, occurrence and initial `Deferred` state. Original means the parser's fence body after container indentation has been removed; the complete original page remains a separate publication input.

For a custom shell, insert `mermaid_head(page.document.diagrams, renderer)` in the trusted page head, append `mermaid_files(mermaid_diagrams(site))` to the generated files, and pass the site to `publish_docs`. `load_docs` attaches the verified runtime and license assets. Publication checks the retained source nodes, complete resource bytes and namespace before creating output, and adds include byte identities to the receipt. The shared default shell needs these same small calls; this change deliberately leaves its concurrent search integration untouched.

Diagram IDs are local to one HTML document. `mermaid_diagrams(site)` returns `PublishedDiagram(route, diagram)` records, and `diagrams.json` qualifies each record by its emitted directory route. Equal `README.md` inputs from separate roots, or one prepared source projected at two routes, can therefore retain the same DOM ID. Duplicate records or nodes within one page are refused. Custom typed shells can call `validate_mermaid_document(body, diagrams, renderer)` without filesystem reads; it validates local bindings, retained source and fixed resource coordinates. Actual asset/include byte verification remains the publication boundary.

Include receipt construction compares its final raw-byte read against the admitted byte digest before creating output. It cannot replace the admitted identity with a newer file digest. The normalized-text digest remains in the diagram's include records: changing CRLF to LF preserves that text identity but still invalidates the admitted bytes.

The renderer uses strict security settings and plain SVG text labels. Author configuration blocks and click directives are not supported. No executable Markdown links are enabled. Both generated resources and the runtime use the explicit root-relative mount; scripts use integrity attributes. The bundle is shipped locally with its notice, not fetched from a CDN.

Readable source stays in the document. Rendering happens in a disposable sibling host, so failure after partial mutation cannot destroy the source. A successful render collapses its source disclosure; load, render and applicable CSP failures open it and offer retry. Without JavaScript or when the mechanism itself is blocked, the initial source remains open. Closed ancestor disclosures defer rendering until revealed. Generic fragment/document-navigation hooks refresh new content and accessible zoom controls retain fit reset.

Mermaid's SVG styles require the host's style policy to permit them. This adapter does not weaken CSP. A restrictive policy is expected to keep the visible source fallback instead. A publication receipt records deferred rendering, never evidence that a browser successfully rendered it.

## Verification

`node tools/embed-mermaid-runtime.cjs --check` verifies the checked-in carrier. The emitter is development tooling, not part of native publication. `tools/check-mermaid-runtime.cjs` runs the actual pinned bundle with Playwright; pass `--runtime` and `--license`. Optional `--corpus` and `--root` exercise a frozen corpus. It verifies non-root hosting, disclosure/navigation/zoom, load retry, invalid syntax, partial mutation and CSP fallback, and blocks external browser requests. Its transition fixture tests browser mechanics; native tests independently exercise the Incan policy and parsing.

Run `incan test tests/test_markdown_mermaid.incn` for the native public-API cases. This change's host results do not substitute for that native gate or for a complete website publication.

The native `tests/test_markdown_mermaid_publication.incn` cases also exercise successful publication and refusal boundaries. Set `PALLAY_TEST_MERMAID_RUNTIME` and `PALLAY_TEST_MERMAID_LICENSE` to the exact pinned bundle and license. Missing or changed inputs fail these tests; they are not skipped or replaced with mock assets. The final-read regression explicitly captures the validated input, changes only its newline bytes, and invokes the same receipt check used by publication.
