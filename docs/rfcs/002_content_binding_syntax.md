# Pallay RFC 002: Content Binding Syntax

- **Status:** Draft
- **Created:** 2026-04-28
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, Pallay RFC 001
- **Issue:** -
- **RFC PR:** -
- **Written against:** Incan v0.2 direction
- **Shipped in:** -

## Summary

This RFC defines the proposed syntax shape for binding canonical content into Pallay surfaces.

Pallay should be able to consume Markdown/frontmatter content, validate required metadata, derive page artifacts, and route content without making the rendered surface the source of truth.

## Core model

Content binding turns source content into typed surface artifacts:

```text
content source
  -> collection
  -> content item
  -> page artifact
  -> route
```

The content source owns content. Pallay owns the projection.

## Motivation

The first practical Pallay target is rendering canonical Markdown content. That requires more than recursively converting files into pages. The surface needs typed metadata, route validation, collection membership, navigation derivation, and source traceability.

If content binding is left implicit, route logic, metadata requirements, navigation rules, and page construction will drift into renderer glue.

## Goals

- Define content sources as explicit artifacts.
- Define required frontmatter.
- Define collections over content.
- Define page generation from content items.
- Preserve source traceability.
- Keep content canonical and rendered output derived.

## Non-goals

- Define a Markdown parser implementation.
- Define the full content schema language.
- Define renderer output.
- Define styling.
- Define interactive behavior.
- Define semantic ownership of content meaning.

## Guide-level explanation

### Content source declaration

A content source identifies where content comes from and what metadata it must provide.

Illustrative syntax:

```incan
content_source DocsContent from "./content" {
    require title: str
    require status: str
    require audience: str
    require category: str
    require canonical_slug: str
}
```

The source path is illustrative. The key idea is that content metadata requirements are declared before rendering.

### Collection declaration

A collection groups content items by path, metadata, or both.

Illustrative syntax:

```incan
collection Whitepapers from DocsContent {
    include "whitepapers/**/*.md"
    where .category == "whitepaper"
}
```

Collections should produce typed content items with validated metadata and body content.

### Page generation

Pages may be generated from content items.

Illustrative syntax:

```incan
pages WhitepaperPages from Whitepapers as paper {
    route = paper.canonical_slug
    title = paper.title
    layout = ArticleLayout

    region body {
        markdown paper.body
    }
}
```

The generated page should preserve the content source path and metadata.

### Explicit page binding

A page may bind to one content item explicitly.

Illustrative syntax:

```incan
page SystemModel {
    from DocsContent.item("system-model/encero-system-model.md")

    route = content.canonical_slug
    title = content.title

    region body {
        markdown content.body
    }
}
```

The `content` binding name is illustrative. The final grammar may choose another form.

## Reference-level explanation

### 1. Content source

A content source should define:

```text
name
root
accepted_formats
required_metadata
optional_metadata
```

Initial accepted format:

```text
Markdown with frontmatter
```

### 2. Required metadata

The initial required metadata set should align with Pallay RFC 000:

```yaml
title: string
status: draft | directional | placeholder | published
audience: technical | executive | mixed
category: system-model | whitepaper | whitepaper-series | research-note | glossary | references
canonical_slug: string
```

This set is not intended to be universal. It is the minimum needed for the first content projection target.

### 3. Collection

A collection should define:

```text
source
include patterns
exclude patterns
metadata filters
sort order
derived route strategy
```

### 4. Content item

A content item should expose:

```text
source_path
frontmatter
body
title
status
audience
category
canonical_slug
links
```

### 5. Generated page

A generated page should expose the normal page artifact fields plus content provenance:

```text
page.source_path
page.content_source
page.content_metadata
```

## Validation rules

Pallay should reject or warn on:

- missing required metadata
- invalid `canonical_slug`
- duplicate routes
- unsupported content format
- broken internal links
- unknown collection source
- content item excluded after being explicitly referenced

The exact error taxonomy belongs in a later implementation RFC.

## Open questions

- Should `status`, `audience`, and `category` be free strings or enums?
- Should `canonical_slug` be required or derivable?
- Should collection filtering reuse general Incan expressions?
- Should content links be resolved during content binding or route construction?
- Should Markdown headings produce a typed outline artifact?

## Decision

Pallay should support explicit content binding syntax centered on:

```text
content_source
collection
content item
generated page
route derivation
source traceability
```

The first implementation should validate metadata and produce page artifacts before adding richer content semantics.
