---
title: Documentation with Pallay
description: Markdown content, Incan components, and inspectable publication.
tags: [documentation, authoring]
---

# Documentation with Pallay

Pallay's documentation profile turns Markdown files into structured document nodes, combines them with Incan-authored components, and publishes HTML with an input/output receipt. The actual Pallay repository is its first consumer.

!!! note "Implementation boundary"
    Incan owns extension handling, component rendering, metadata, headings, navigation, link diagnostics, search ranking and publication. The pinned `markdown-rs` library supplies standard CommonMark/GFM parsing through a private adapter.

## Author content

Write ordinary Markdown and use supported documentation blocks where they help the reader. [The Markdown guide](markdown.md) demonstrates the current profile. [The architecture overview](architecture.md) uses Pallay's own diagram engine.

## Build and inspect

```console
INCAN=/path/to/compatible/incan tools/docs-site
```

The development builder uses the prepared Incan 0.6 compiler. It reads real repository documentation, writes a static site, and starts a native Incan preview with ranked search. The current toolchain still needs the already tracked local generated-Cargo workaround for web delivery; this is not release packaging.

The preview prepares pages, diagrams and a compact search projection at startup. Subsequent requests hash the current Markdown sources and referenced assets; unchanged inputs reuse prepared output. Saving, adding or removing documentation invalidates that content fingerprint and triggers a refresh on the next page or search request. One request rebuilds while concurrent requests retain the previous complete preview generation. This currently regenerates the corpus after a change; dependency-aware rebuilding of individual pages remains future work. Changes to compiled Incan components require rebuilding and restarting the server.

## Static publication and live preview

The static output includes navigation, heading links, code presentation, native collapsible blocks, content tabs, assets, diagrams, a browsable search index, search data and a development receipt. It requires no Python or Node application runtime.

Static publication now emits the shared ranked-search projection and generic browser target, alongside ordinary browse links. The native preview delegates to the same versioned search policy. See [static search](static-search.md) for Unicode behavior, keyboard bindings, validation boundaries and the remaining native conformance gate.

[Branded document shells](document-components.md) describes typed local stylesheets, icons, theme colors and shared search/Mermaid attachments without consumer scripts or HTML scraping.

## Capability target

MkDocs Material is the feature and UX benchmark. This implementation is not a drop-in replacement for every Material extension or plugin. The acceptance path includes copyable and annotated code, cross-page tab synchronization, version aliases, redirects, incremental builds, generated content, math, a richer extension registry, localization and release publication. Unsupported features must remain visible in diagnostics or capability documentation.

Pallay remains a broader authored-experience system. Documentation is one publication profile.
