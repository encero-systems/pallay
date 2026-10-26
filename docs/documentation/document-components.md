# Branded document shells

`DocumentPage` accepts an existing `DocumentNode` body. Use the same header, main content and footer nodes you already compose; do not scrape a rendered HTML page or copy a component's JavaScript into the consumer.

The head has purpose-specific fields:

- `stylesheets`: ordered local CSS paths.
- `favicon`: an optional local PNG, ICO, SVG, WebP or JPEG path.
- `theme_color`: an optional literal `#RGB` or `#RRGGBB` color.

```incan
page = DocumentPage(
    title="Incan",
    body=approved_shell,
    stylesheets=[
        website_mount + "assets/fonts/fonts.css",
        website_mount + "style.css",
        docs_base + "docs.css",
    ],
    favicon=website_mount + "assets/incan-logo.png",
    theme_color="#080c0a",
    searches=[shared_search],
    diagrams=parsed_page.diagrams,
    mermaid=site.mermaid,
)
html = lower_document(page)?
```

These URLs are literal, root-relative publication paths. Schemes, protocol-relative URLs, backslashes, controls, dot segments, empty segments, queries, fragments and percent-encoded paths are refused. Pass literal Unicode and interior spaces rather than pre-encoding them. CSS links must end in `.css`; duplicate or canonically equivalent links are errors. A component-owned stylesheet cannot also be supplied as a custom link. Fonts CSS stays external, so its relative font URLs retain their original meaning.

A valid link does not prove its asset exists. The consumer must retain the actual CSS, fonts and icon in its declared publication inputs and output namespace. The normal publisher still rejects colliding files/assets and binds their bytes in the receipt. Website mount and documentation base can differ; provide each explicitly.

## Shared search and diagrams

Attach `StaticSearch` through `searches` and emit `static_search_files` once for its corpus. Supply `SearchBindings()` explicitly when constructing `StaticSearch` with the current imported-constructor toolchain; relying on its constructor-expression default is affected by the tracked Incan#2427 limitation. The component's input, results, status and count must occupy separate subtrees.

Attach page-local `DeferredDiagram` values through `diagrams` and the admitted `MermaidBrowser` through `mermaid`. Lowering calls the shared pure attachment validator: missing, duplicate, orphan or changed source bindings refuse output. It verifies the closed renderer projection without rereading all source files. A page with no diagrams emits no diagram mechanism.

At site assembly, use `mermaid_files(mermaid_diagrams(site))` once. That shared collection carries publication routes; do not emit a separate `diagrams.json` per page or concatenate competing manifests. `load_docs` supplies verified renderer/license assets, and `publish_docs` revalidates source/include/asset identities. Lowered HTML is not proof of successful publication or browser rendering.

Search and diagrams cannot own overlapping subtrees or share a JSON-resource identity. In mixed pages, destructive `RemoteView` targets/notices, `ViewCommand` outputs and `DetailDock` toggle labels must resolve to unique literal `#id` nodes disjoint from these components. A complex source/event selector may be retained when an explicit `#id` replacement target is supplied. This bounded profile does not interpret arbitrary CSS selectors to infer mutation ownership. Split-pane collapse labels must use a literal lowercase `data-` attribute name; every matching node in the document must be disjoint from component bindings. This document-wide check is conservative even when a view scopes its labels more narrowly. Automatic `time[data-unix]` localization is checked too, including anonymous wrappers and nodes inside a component.

`GraphView` currently has additional implicit mutation roots, so combining it with static search or Mermaid is refused until those roots become explicit. Legacy-only graph/remote pages keep their existing behavior. Non-destructive inspector visibility/class updates do not acquire ownership of child content. Incan validates the initial tree and emits the protected binding identities in the document plan. The browser mechanism checks actual mutation roots before mounting and before content replacement, including fragment installation and label/localization updates. It refuses overlap instead of deleting component content. These guards are not a mutation observer for arbitrary unrelated host changes.

The existing inline stylesheet/document-runtime policy is unchanged. This feature adds no CSP allowances, arbitrary head markup or author script slot. The deployment must permit the resources it chooses to use; denied component execution retains the component's documented fallback.

## Verification boundary

`tests/test_document_head.incn` exercises public lowering and refusal contracts. Run it with the matched package compiler, alongside document-binding and static-search tests. Source review or JavaScript mechanism tests do not execute this native composition layer. Follow native acceptance with actual generated-page browser checks for CSS/font paths, CSP, prefixed hosting, search and diagram fallback.
