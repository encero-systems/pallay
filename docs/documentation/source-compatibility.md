# Importing existing documentation

Pallay retains source identity when importing a documentation tree. Reader pages,
images and downloadable source files have separate publication roles.

## Heading IDs

A Markdown heading may end with an explicit ID, such as
`## Call-site type arguments {#call-site-type-arguments}`. The marker is removed
from reader text. The heading, table-of-contents record, search text and local
link validator use the same resulting heading.

Explicit IDs are reserved before automatic heading slugs are assigned. Repeated
automatic titles receive numeric suffixes. Duplicate explicit IDs, including a
collision with an HTML section ID, fail instead of being silently renamed.
Empty IDs, ASCII whitespace/control characters and markup delimiters are refused.
Markers inside inline code and fenced code remain literal examples.

## Structural HTML in the book profile

The `incan-book` profile admits block-position structural containers, including
articles, sections, headings, paragraphs, lists, tables, figures and disclosures.
Their visible text, child elements, links and IDs enter the existing typed
`DocumentNode` tree. They are not replaced with empty anchor placeholders.

An explicit `markdown="1"` wrapper recursively imports its body as Markdown.
Raw HTML children remain HTML; Markdown-generated children remain Markdown.
Fenced code and inline code inside Markdown wrappers cannot close the surrounding
container. The importer removes the `markdown` processing attribute from output.
Nested Markdown inside an unmarked raw HTML container is refused.

This is not a general raw-HTML switch. The existing document parser and tree
validator still reject unsupported elements, event attributes, executable URL
schemes and unsafe inline styles. Unsupported or malformed structures fail.
The default Markdown profile retains its existing HTML policy.

`DocumentUrlBase` is a closed provenance enum on `DocumentNode`, not an HTML
attribute. Factory-created nodes use `Source`; imported HTML uses
`RenderedDirectory`. Serialization emits neither the enum nor an origin marker.
Markdown image URLs resolve from the source file's directory. Imported book HTML
image URLs retain the original directory-page convention. Existing directory-page
`href` compatibility is preserved separately; the new image behavior does not
change unrelated page links.

## Source downloads

Declare a source file that readers should download through `DocsConfig.downloads`:

```incan
DocsDownload(
    source="RFCs/TEMPLATE.md",
    route="sources/RFCs/TEMPLATE.md",
    digest="sha256:<64 lowercase hexadecimal digits>",
)
```

The digest must be the actual SHA-256 digest of the file bytes. The source path
is relative to `DocsConfig.root`; the route is relative to the publication root.
`load_docs` retains those exact bytes in a `DocsAsset`. Links to the declared
source are rewritten to the mounted download route. The file does not become a
reader page. Fragment links into downloads are refused because the downloaded
file is not an HTML anchor target.

Before writing output, `publish_docs` rereads the source, verifies the declared
digest and checks that the corresponding asset remains present and unchanged.
Unsafe paths, symlink traversal, duplicate declarations, page/download ambiguity,
and output route collisions fail. The ordinary publication receipt records the
source asset digest and emitted bytes.

The download declaration owns its route. Do not also provide a `GeneratedFile`
for the same output: the publisher refuses that collision. Consumers already
copying their full source tree must omit declared downloads from that separate
copy list.

The focused fixtures are `test_markdown_structure.incn` and
`test_docs_downloads.incn`. Full-corpus publication remains a separate acceptance
gate; these interfaces do not waive unresolved-link or input-integrity failures.
