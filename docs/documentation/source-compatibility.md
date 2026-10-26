# Importing existing documentation

Pallay retains source identity when importing a documentation tree. Reader pages, images and downloadable source files have separate publication roles.

## Heading IDs

A Markdown heading may end with an explicit ID, such as `## Call-site type arguments {#call-site-type-arguments}`. The marker is removed from reader text. The heading, table-of-contents record, search text and local link validator use the same resulting heading.

Explicit IDs are reserved before automatic heading slugs are assigned. Repeated automatic titles receive numeric suffixes. Duplicate explicit IDs, including a collision with an HTML section ID, fail instead of being silently renamed. Empty IDs, ASCII whitespace/control characters and markup delimiters are refused. Markers inside inline code and fenced code remain literal examples.

## Structural HTML in the book profile

The `incan-book` profile admits block-position structural containers, including articles, sections, headings, paragraphs, lists, tables, figures and disclosures. Their visible text, child elements, links and IDs enter the existing typed `DocumentNode` tree. They are not replaced with empty anchor placeholders.

An explicit `markdown="1"` wrapper recursively imports its body as Markdown. Raw HTML children remain HTML; Markdown-generated children remain Markdown. Fenced code and matched inline code inside Markdown wrappers cannot close the surrounding container. Unmatched backticks remain literal text; spans cannot cross paragraph or block boundaries. The importer removes the `markdown` processing attribute from output. Nested Markdown inside an unmarked raw HTML container is refused.

This is not a general raw-HTML switch. A documentation-only allowlist admits static structure and native disclosure. Forms, buttons, inputs, embedding elements, SVG, inline styles, and unrecognized attributes fail rather than being stripped. Links use `href`; images use `src`. Alternate URL hooks such as `formaction`, `ping`, `srcset` and `cite` are outside the profile. URLs admit local paths, HTTP/HTTPS, and mail links; control characters, backslashes and other schemes fail. The general authored application template policy is unchanged.

Raw HTML uses the existing template entity decoder. Its supported references are `&lt;`, `&gt;`, `&quot;`, `&#39;`, `&#x27;`, `&nbsp;`, and `&amp;`. Ordinary ampersands such as `R&D`, `AT&T`, and query strings containing `&y=2` are preserved. Unsupported numeric references, semicolon-terminated named-reference syntax, and [legacy HTML reference prefixes](https://html.spec.whatwg.org/multipage/named-characters.html) such as `&copy` fail explicitly before decoding. This bounded policy also refuses legacy prefixes in attributes, where browser parsing can depend on the following character; escape an intended literal prefix as `&amp;copy`. It does not add a second entity decoder. Markdown inside a `markdown="1"` wrapper continues to use the standard Markdown parser’s entity handling. The default Markdown profile retains its existing HTML policy.

`DocumentUrlBase` is a closed provenance enum on `DocumentNode`, not an HTML attribute. Factory-created nodes use `Source`; imported HTML uses `RenderedDirectory`. Serialization emits neither the enum nor an origin marker. Markdown image URLs resolve from the source file's directory. Imported book HTML image URLs retain the original directory-page convention. Existing directory-page `href` compatibility is preserved separately; the new image behavior does not change unrelated page links.

## Source downloads

Declare a source file that readers should download through `DocsConfig.downloads`:

```incan
DocsDownload(
    source="RFCs/TEMPLATE.md",
    route="sources/RFCs/TEMPLATE.md",
    digest="sha256:<64 lowercase hexadecimal digits>",
)
```

The digest must be the actual SHA-256 digest of the file bytes. The source path is relative to `DocsConfig.root`; the route is relative to the publication root. `load_docs` retains those exact bytes in a `DocsAsset`. Links to the declared source are rewritten to the mounted download route. The file does not become a reader page. Fragment links into downloads are refused because the downloaded file is not an HTML anchor target.

Before writing output, `publish_docs` rereads the source, verifies the declared digest and checks that the corresponding asset remains present and unchanged. Unsafe paths, symlink traversal, duplicate declarations, page/download ambiguity, and output route collisions fail. The ordinary publication receipt records the source asset digest and emitted bytes.

The download declaration owns its route. Do not also provide a `GeneratedFile` for the same output: the publisher refuses that collision. Consumers already copying their full source tree must omit declared downloads from that separate copy list.

The focused fixtures are `test_markdown_structure.incn` and `test_docs_downloads.incn`. Full-corpus publication remains a separate acceptance gate; these interfaces do not waive unresolved-link or input-integrity failures.

## Explicit reader components

A consumer can pass `components` to `parse_markdown` or `load_docs`. Each `MarkdownComponent` binds an exact block to its original page path or snippet include key, a typed `DocumentNode`, and an optional Markdown body. Matching occurs only at a block boundary outside fenced code. A declaration for one snippet cannot admit similar controls in another source. Duplicate declarations, unsafe output nodes, unsupported nested Markdown, and the final document safety checks still fail the build.

This seam lets a consumer recognize its own legacy component syntax without putting project names or CSS conventions in shared Markdown policy. The consumer must retain its original source bytes and include dependencies in the publication receipt; it owns source-shape recognition and content preservation. The default structural profile continues to refuse forms, buttons and inputs.

`TableFilter` declares filter labels, empty feedback, status column, and presentation classes in Incan. `table_filter` and `filter_table` connect one named control to one table host; the shared browser mechanism applies text/status filtering, counts, badges and Escape clearing within that host. `disclosure_table` and `disclosure_button` bind row buttons to existing native `details` IDs. The mechanism preserves those nodes and their links, keeps one row open at a time, and records the active fragment. Native summaries remain available without scripting. Consumers supply no JavaScript callbacks.

The component seam is separate from general `parse_template`; executable elements/attributes remain invalid. The shared template validator also checks `formaction` as a URL attribute.

Reference-link definitions and footnotes have page scope across includes, extension chunks and explicit Markdown wrappers. Incan prepares one logical Markdown stream with opaque markers for typed wrappers and raw leaves. The existing Markdown mechanism renders that stream once, assigning first-definition precedence, call numbering, unique IDs, backlinks and a single root footnote section. Incan then reconstructs the wrappers while retaining each typed node's URL provenance. Definition-looking fenced/indented code and raw structural HTML do not declare links.

Marker identities are bound to the complete authored input namespace. Similar-looking author text and code stay content; actual source collisions, duplicate markers, mismatched closures or boundaries consumed by source syntax fail explicitly before a page is returned. An unclosed fence at the end of a prepared chunk is closed structurally, so its body remains literal code and cannot consume the next generated boundary. Source paths, heading identities and include dependencies remain attached to the original page.

`disclosure_table` declares smooth scrolling for an initial fragment and viewport preservation after row/button activation by default. Consumers can disable either behavior through its typed boolean arguments. The generated mechanism restores a captured viewport after two animation frames; actual browser layout and motion remain part of emitted-page acceptance.
