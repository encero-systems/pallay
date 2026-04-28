# Pallay Roadmap

## Status

Directional roadmap.

This document defines Pallay's current north star, the capability areas required to reach it, and the process for moving from research to design to architecture to RFCs.

The roadmap is intentionally upstream of RFCs. It exists so Pallay does not create isolated RFCs before the problem space is understood.

## North star

Pallay should be able to replace the current Incan documentation site publication stack.

That means replacing the role currently played by MkDocs Material and its surrounding ecosystem, not merely rendering Markdown files.

The target is a documentation publication system:

```text
author
  -> content discovery
  -> Markdown compatibility
  -> document graph
  -> site graph
  -> navigation graph
  -> render graph
  -> asset graph
  -> search graph
  -> validation
  -> versioning
  -> deployment
  -> published site
```

The current Incan docs-site is the first concrete compatibility target.

## Current compatibility baseline

The current docs-site uses:

- MkDocs
- MkDocs Material
- mike for versioned publication
- mkdocs-gen-files
- MkDocs search
- MkDocs tags
- Python Markdown extensions
- PyMdown Extensions
- Pygments with a custom Incan lexer hook
- custom JavaScript assets
- custom CSS assets

The current Markdown/configuration surface includes:

- admonitions
- attribute lists
- footnotes
- math via Arithmatex / MathJax
- Markdown in HTML
- collapsible details
- syntax highlighting
- inline highlighting
- snippets/includes
- superfences
- Mermaid fences
- tabbed content
- table of contents permalinks
- code copy
- code annotations
- linked tabs
- section navigation
- index pages
- tags
- search
- version metadata
- edit links
- strict validation behavior

## Guiding principle

The goal is not to clone MkDocs internally.

The goal is:

```text
accept a compatible authoring surface
lower it into Pallay-native typed artifacts
publish through a Pallay-native site pipeline
```

PyMdown Extensions and MkDocs Material are compatibility references. They are not the architecture.

## Process model

Pallay work should move through four stages:

```text
research -> design -> architecture -> RFC
```

### Research

Research answers:

- What does the existing system do?
- What behavior do users depend on?
- What prior art exists?
- What implementation options exist?
- What constraints come from Incan, the browser, deployment, and publishing?
- What compatibility behavior must Pallay preserve?

Research may include source reading, documentation review, behavior inventories, prototype notes, comparison tables, and open questions.

### Design

Design answers:

- What should Pallay expose to users?
- What are the user-facing concepts?
- What compatibility profile should be supported?
- What should be explicit versus derived?
- What should be configurable?
- What tradeoffs are acceptable?

Design is still allowed to be exploratory. It should not pretend implementation details are settled.

### Architecture

Architecture answers:

- What artifacts exist internally?
- What are the boundaries between parsers, graphs, renderers, assets, search, validation, and deployment?
- What is native Incan?
- What is Rust-backed if needed?
- What runs at build time, server time, browser time, or deployment time?
- What are the extension points?
- What must be deterministic?

Architecture should define stable internal boundaries before RFCs specify behavior.

### RFC

RFCs define accepted implementation-facing behavior.

An RFC should not be written merely because an idea exists. It should be written when enough research, design, and architecture work exists to make a decision durable.

## Definition of enough research

A topic has enough research to proceed to design when all of the following are true:

1. The existing MkDocs / MkDocs Material / PyMdown behavior is inventoried for that topic.
2. Current Incan docs-site usage is checked for that topic.
3. At least two implementation strategies are identified.
4. Compatibility requirements are separated from implementation preferences.
5. Known risks are documented.
6. Open questions are explicit.
7. The minimum acceptable compatibility target is stated.
8. The long-term ideal target is stated.
9. Any dependency on Incan language/runtime/stdlib capabilities is identified.
10. Any dependency on browser JavaScript, WASM, CSS, or deployment infrastructure is identified.

A topic has enough design to proceed to architecture when:

1. User-facing concepts are named.
2. Required configuration or syntax is sketched.
3. Compatibility behavior is described through examples.
4. Non-goals are stated.
5. The design does not conflict with Pallay's layer boundary.

A topic has enough architecture to proceed to RFC when:

1. Internal artifacts are named.
2. Data flow is defined.
3. Extension points are identified.
4. Validation and diagnostics requirements are known.
5. Build/server/browser/deployment execution context is clear.
6. Implementation dependencies are acceptable or explicitly deferred.
7. The RFC can define behavior without hiding unresolved architectural decisions.

## Capability breakdown

### 1. Documentation publication north star

Goal:

Define the full target Pallay must reach to replace the Incan docs-site publication system.

Research tasks:

- Inventory current `mkdocs.yml`.
- Inventory current dependencies.
- Inventory current hooks.
- Inventory current custom CSS and JavaScript.
- Inventory current navigation structure.
- Inventory current CI/deployment flow.
- Identify `mike` behavior used by the docs-site.
- Identify compatibility gaps between rendering, versioning, and deployment.

Enough research:

- A complete feature inventory exists.
- The publication lifecycle is mapped from authoring to deployment.
- The current CI/deployment behavior is understood.
- The north-star scope is separated from implementation phases.

Likely outputs:

- research note: docs-site compatibility inventory
- design note: documentation publication system
- architecture note: publication pipeline
- RFC: docs publication north star

### 2. Markdown compatibility profile

Goal:

Define the Markdown dialect Pallay must accept to replace the current docs-site.

Research tasks:

- Study Python Markdown extension behavior used by the docs-site.
- Study PyMdown Extensions behavior used by the docs-site.
- Inventory actual Markdown patterns in current docs.
- Identify syntax that must round-trip semantically into typed Pallay document nodes.
- Identify syntax that can be renderer-only.
- Identify unsafe features, especially snippets/includes.

Enough research:

- Each enabled extension has an entry with behavior, examples, and Pallay equivalent.
- Current docs-site usage is measured or sampled.
- Compatibility must-haves and nice-to-haves are separated.
- Security constraints for includes/snippets are documented.

Likely outputs:

- research note: PyMdown compatibility inventory
- design note: Pallay Markdown profile
- architecture note: document parser and node model
- RFC: Markdown compatibility profile

### 3. Document graph

Goal:

Define the typed document representation produced after parsing Markdown and extensions.

Research tasks:

- Identify required document node types.
- Determine how headings, anchors, footnotes, admonitions, tabs, code blocks, snippets, diagrams, math, tables, and attributes become typed nodes.
- Determine source span and provenance requirements.
- Determine how errors should point back to source.

Enough research:

- Required node taxonomy exists.
- Source traceability needs are documented.
- Examples map Markdown input to document graph output.
- Diagnostics requirements are clear.

Likely outputs:

- design note: document node model
- architecture note: document graph
- RFC: document graph and node taxonomy

### 4. Site graph, routes, and navigation

Goal:

Define how documents become a navigable site.

Research tasks:

- Inventory MkDocs navigation behavior.
- Study section navigation, index pages, nested nav, and generated nav.
- Identify route collision behavior.
- Identify canonical URL and directory URL behavior.
- Identify edit URI/source link behavior.

Enough research:

- Current nav model is reproduced as data.
- Route generation rules are documented.
- Index-page behavior is understood.
- Source/edit link model is defined.

Likely outputs:

- design note: site graph and navigation
- architecture note: route registry
- RFC: site graph, routes, and navigation

### 5. Rendering and theme system

Goal:

Define how Pallay renders typed graphs into a documentation site and replaces the Material theme surface.

Research tasks:

- Inventory MkDocs Material layout features used by the docs-site.
- Inventory CSS requirements.
- Inventory responsive behavior.
- Inventory dark/light/system theme behavior.
- Identify required surface primitives: header, sidebar, TOC, content area, footer, search box, version selector, tags, admonitions, tabs, code blocks.

Enough research:

- Theme primitives are listed.
- CSS responsibilities are separated from semantic document nodes.
- Required HTML output shape is sketched.
- Accessibility requirements are identified.

Likely outputs:

- research note: Material theme inventory
- design note: Pallay docs theme
- architecture note: render graph and theme assets
- RFC: render graph and docs theme

### 6. Code highlighting and code intelligence

Goal:

Define how Pallay highlights Incan and other languages in documentation.

Research tasks:

- Inventory current Pygments usage.
- Inspect custom Incan lexer behavior.
- Compare Pygments, Syntect, Tree-sitter, Shiki, and native Incan options.
- Determine support for code titles, annotations, line numbers, copy buttons, and inline highlighting.
- Determine how highlighting should relate to future checked examples or playgrounds.

Enough research:

- Options are compared against requirements.
- Incan highlighting path is recommended.
- Code block metadata model is defined.
- Browser/build-time split is understood.

Likely outputs:

- research note: syntax highlighting options
- design note: code block model
- architecture note: highlighter boundary
- RFC: code highlighting and code intelligence

### 7. Search

Goal:

Define documentation search, including index construction and browser runtime behavior.

Research tasks:

- Study MkDocs search output and behavior.
- Identify current docs-site search expectations.
- Compare JS search, WASM search, and native build-time indexing options.
- Determine search index artifact format.
- Determine per-version search behavior.

Enough research:

- Build-time indexing model is defined.
- Browser runtime options are compared.
- WASM feasibility is assessed.
- Versioned search behavior is specified.

Likely outputs:

- research note: search architecture
- design note: search UX and index format
- architecture note: search graph and browser runtime
- RFC: search index and browser runtime

### 8. Diagrams and rich blocks

Goal:

Define support for Mermaid and other rich fenced content.

Research tasks:

- Inventory Mermaid usage.
- Study SuperFences custom fence behavior.
- Determine diagram node model.
- Determine JS asset loading model.
- Identify future diagram/rendering targets.

Enough research:

- Mermaid compatibility behavior is specified.
- Custom fence registry model is sketched.
- Asset loading requirements are known.

Likely outputs:

- research note: diagram and custom fence compatibility
- design note: rich block model
- architecture note: custom fence registry
- RFC: rich blocks and custom fences

### 9. Generated content and extension hooks

Goal:

Replace MkDocs plugin/hook behavior such as generated files and custom lexer registration.

Research tasks:

- Inventory `mkdocs-gen-files` usage.
- Inventory hooks.
- Identify generated snippets and generated pages.
- Define safe extension hooks.
- Determine whether hooks are Incan-native, Rust-backed, or external process based.

Enough research:

- Current generated content behavior is understood.
- Hook lifecycle is mapped.
- Extension safety model is described.
- Generated provenance requirements are known.

Likely outputs:

- research note: generated content and hooks inventory
- design note: Pallay extension model
- architecture note: hook lifecycle
- RFC: generated content and extension hooks

### 10. Validation and diagnostics

Goal:

Define strict build behavior and diagnostics.

Research tasks:

- Inventory MkDocs strict validation behavior.
- Identify link validation rules.
- Identify metadata validation rules.
- Identify route and nav validation rules.
- Identify diagnostics formatting expectations.

Enough research:

- Validation categories are listed.
- Severity model is proposed.
- Source span/provenance needs are clear.
- Fail/warn behavior is defined.

Likely outputs:

- research note: validation behavior inventory
- design note: diagnostics model
- architecture note: validation pipeline
- RFC: validation and diagnostics

### 11. Versioning and deployment

Goal:

Replace mike and the current docs publication workflow.

Research tasks:

- Inspect current CI deployment workflow.
- Study mike's versioning and alias model.
- Identify branch/output structure.
- Identify custom domain/base URL needs.
- Identify rollback and preview needs.
- Identify search and assets per version.

Enough research:

- Current deployment flow is mapped.
- Version and alias semantics are understood.
- GitHub Pages output model is specified.
- CI command shape is proposed.
- Rollback and preview requirements are documented.

Likely outputs:

- research note: mike and deployment inventory
- design note: publication model
- architecture note: versioned output and deploy target
- RFC: versioning and deployment

### 12. Execution contexts

Goal:

Define where Pallay/Incan code runs across build, server, browser, and embedded examples.

Research tasks:

- Define build-time execution needs.
- Define dev server needs.
- Define browser-time WASM needs.
- Define server-time `std.web` integration needs.
- Define embedded example execution or checking.
- Identify relationship between static output and dynamic surfaces.

Enough research:

- Execution contexts are clearly separated.
- Required runtime capabilities are listed.
- WASM use cases are classified.
- Server integration points are identified.
- Non-browser build and deployment behavior is clear.

Likely outputs:

- research note: execution context model
- design note: build/server/browser execution
- architecture note: execution boundaries
- RFC: execution contexts

## Priority order

Research should start in this order:

1. Documentation publication north star
2. Markdown compatibility profile
3. Versioning and deployment
4. Site graph, routes, and navigation
5. Document graph
6. Rendering and theme system
7. Code highlighting and code intelligence
8. Search
9. Diagrams and rich blocks
10. Generated content and extension hooks
11. Validation and diagnostics
12. Execution contexts

This order is not an implementation order. It is a research order designed to clarify the full shape before narrowing into RFCs.

## Immediate next research artifacts

Create these before writing more implementation RFCs:

1. `docs/research/docs_site_compatibility_inventory.md`
2. `docs/research/pymdown_compatibility_inventory.md`
3. `docs/research/mike_deployment_inventory.md`
4. `docs/research/syntax_highlighting_options.md`
5. `docs/research/search_architecture_options.md`

These should give Pallay enough grounding to design the first real documentation publication RFCs.
