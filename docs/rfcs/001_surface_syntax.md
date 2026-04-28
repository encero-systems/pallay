# Pallay RFC 001: Surface and Page Syntax

- **Status:** Draft
- **Created:** 2026-04-28
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000
- **Issue:** -
- **RFC PR:** -
- **Written against:** Incan v0.2 direction
- **Shipped in:** -

## Summary

This RFC defines the first proposed Pallay authoring surface for governed experience surfaces.

The goal is to describe pages, routes, layouts, regions, and rendered content as typed source artifacts rather than ad hoc templates. This is not a final grammar. It establishes the syntax shape Pallay should explore before implementation.

## Core model

Pallay source should describe a surface as a set of typed declarations:

```text
surface
  -> layouts
  -> pages
  -> routes
  -> regions
  -> rendered content
```

The smallest useful static surface is:

```text
Surface
  -> Page
  -> Route
  -> Layout
  -> Region
```

## Motivation

Experience surfaces drift when routes, layouts, content, navigation, and interaction boundaries are defined in framework-specific files without a shared model.

Pallay should make the surface model explicit before rendering. A page should be inspectable as a typed artifact before it becomes HTML, an app view, an API response, an assistant card, or another rendered target.

## Goals

- Define a source-level syntax shape for surfaces and pages.
- Make routes explicit.
- Make layouts and regions explicit.
- Treat rendered content as part of a typed surface artifact.
- Keep the syntax Incan-native rather than framework-native.
- Avoid selecting a rendering framework.

## Non-goals

- Define final grammar.
- Define CSS, styling, or theme syntax.
- Define component implementation.
- Define runtime interaction semantics.
- Define authentication, permissions, or personalization.
- Define content ingestion; see Pallay RFC 002.
- Define actions and forms; see Pallay RFC 003.

## Guide-level explanation

### Surface declaration

A surface groups pages, routes, layouts, and shared metadata.

Illustrative syntax:

```incan
surface Docs {
    title = "Docs"
    base = "/"

    layout MainLayout {
        region header
        region main
        region footer
    }

    page Home {
        route = "/"
        title = "Home"
        layout = MainLayout

        region main {
            text "Pallay makes governed interaction explicit."
        }
    }
}
```

The important idea is not the exact spelling. The important idea is that a surface is declared as source, not assembled implicitly by a renderer.

### Page declaration

A page is a typed surface artifact with a route, metadata, layout, and regions.

Illustrative syntax:

```incan
page WhitepaperIndex {
    route = "/whitepapers"
    title = "Whitepapers"
    layout = MainLayout

    region main {
        heading "Whitepapers"
        text "Foundational papers and research notes."
    }
}
```

Pages should compile into page artifacts that downstream renderers can consume.

### Route declaration

Routes should be explicit and inspectable.

Illustrative syntax:

```incan
page SystemModel {
    route = "/system-model"
    title = "System Model"
}
```

Routes should be validated for collisions before rendering.

### Layout declaration

Layouts define named regions. They should not own page content.

Illustrative syntax:

```incan
layout ArticleLayout {
    region masthead
    region body
    region references
}
```

A page using the layout must provide valid region content or accept declared defaults.

### Region declaration

Regions are the first boundary for structured rendering.

Illustrative syntax:

```incan
region body {
    heading "Governed experience surfaces"
    markdown content.body
}
```

Regions should be inspectable so Pallay can reason about what content will be rendered and where.

## Reference-level explanation

### 1. Surface

A `surface` declaration owns a namespace for pages, layouts, navigation, and shared metadata.

Potential fields:

```text
title: str
base: str
layouts: list[Layout]
pages: list[Page]
navigation: optional Navigation
```

### 2. Page

A `page` declaration defines a renderable unit.

Potential fields:

```text
name: identifier
route: str
title: str
layout: Layout
regions: map[str, RegionContent]
metadata: map[str, Value]
```

The page artifact should preserve source traceability.

### 3. Layout

A `layout` declaration defines valid regions.

Potential fields:

```text
name: identifier
regions: list[Region]
defaults: optional map[str, RegionContent]
```

Layouts should define shape, not business meaning.

### 4. Region

A `region` declaration defines an insertion point for content.

Potential fields:

```text
name: identifier
allowed_content: optional list[ContentKind]
required: bool
```

### 5. Renderable content

Initial renderable content kinds may include:

- `text`
- `heading`
- `markdown`
- `link`
- `list`
- `table`

These are not visual components. They are semantic renderable nodes.

## Open questions

- Should `surface` declarations live in `.incan` source files or separate Pallay source files?
- Should pages be nested inside surfaces or declared independently and registered into a surface?
- Should routes be string literals only, or can they be derived from content metadata?
- How much of layout should be source-level versus renderer-level?
- What is the minimum renderable node set?

## Decision

Pallay should explore a source-level surface syntax centered on:

```text
surface
page
route
layout
region
renderable content
```

The first implementation should prove page and route artifact construction before adding interaction semantics.
