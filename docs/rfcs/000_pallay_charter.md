# Pallay RFC 000: Project Charter and Surface Model

- **Status:** Draft
- **Created:** 2026-04-28
- **Author(s):** Danny Meijer
- **Related:** `encero.systems`, Pallay whitepaper
- **Issue:** -
- **RFC PR:** -
- **Written against:** Incan v0.2 direction
- **Shipped in:** -

## Summary

Pallay is the governed experience surface layer for the Encero system.

It is intended to be built like InQL: in Incan, with Incan, and for Incan. Pallay consumes canonical content, semantic definitions, system context, and governed capability, then projects them into human and programmatic interaction surfaces.

This RFC establishes Pallay's initial project charter, repository surface, documentation surface, layer boundaries, and first target: rendering `encero.systems` from canonical Markdown content.

It does not define Pallay syntax, a renderer implementation, a component model, or a full interaction language.

## Core model

Pallay owns governed experience surfaces.

The initial model is:

```text
canonical content or governed capability
  -> content / capability adapter
  -> typed surface artifact
  -> route or interaction boundary
  -> rendered or actionable surface
  -> interaction evidence
```

For the first `encero.systems` use case, this narrows to:

```text
Markdown/frontmatter content
  -> Markdown adapter
  -> page artifact
  -> route registry
  -> static site output
```

The first implementation target is intentionally small. The repository shape should still reflect the long-term role: Pallay is not a JavaScript website framework. It is an Encero layer that should be implemented in the same family as InQL and Incan.

## Motivation

Encero needs a consumption layer that can preserve meaning when governed capability becomes an experience. Dashboards, apps, APIs, assistants, embedded workflows, approvals, and exports are not neutral presentation details. They are where people and systems make decisions.

A surface that helps a user make an unsafe decision has failed, even if the UI behaved as implemented.

Pallay exists to make experience surfaces explicit, typed, inspectable, and eventually governed by the same preservation model as the rest of the system.

The immediate need is simpler: render the `encero.systems` content repository into a website without turning that website into the canonical source of truth. This first target gives Pallay a concrete surface while preserving the larger design space.

## Goals

- Establish Pallay as the governed experience surface layer.
- State that Pallay is intended to be built in Incan, with Incan, and for Incan.
- Align Pallay's repository shape with InQL-style source-first layout.
- Define the initial surface model at the level of content, page artifacts, routes, and static output.
- Treat the Pallay whitepaper as part of Pallay's project surface without making it the normative implementation specification.
- Establish `encero.systems` as the first projection target.
- Preserve the boundary between canonical content and rendered website output.
- Prevent Pallay from becoming a semantic source of truth, query layer, execution engine, or governance engine.

## Non-goals

- Define Pallay syntax.
- Define a component language.
- Define a renderer implementation.
- Select a frontend framework.
- Define interactive dashboards, auth, agents, permissions, or runtime governance.
- Define semantic meaning for metrics, KPIs, ontology terms, or policies.
- Replace `encero.systems` as the canonical content repository.
- Replace InQL, Hees.io, Encero Cloud, or Hees.ai.

## Guide-level explanation

### What Pallay does first

The first usable Pallay target should consume a content repository and emit a static website.

The initial command shape is:

```bash
pallay build ../encero.systems --out dist
```

The initial adapter should read Markdown files with frontmatter:

```yaml
title: string
status: draft | directional | placeholder | published
audience: technical | executive | mixed
category: system-model | whitepaper | whitepaper-series | research-note | glossary | references
canonical_slug: string
```

The adapter should produce typed page artifacts. A static output adapter should render those artifacts using canonical slugs.

### Content is canonical; website is projection

The `encero.systems` repository owns canonical content:

```text
content/
  system-model/
  whitepapers/
  research-notes/
  glossary/
  references/
```

Pallay consumes that content and projects it into a site. Pallay must not become the place where the content meaning is redefined.

The rule is:

```text
content is canonical
website is a projection
```

### The whitepaper belongs to the project surface

The Pallay whitepaper explains why Pallay exists. It should be visible from the Pallay repository surface and eventually from the Pallay-rendered website surface.

The whitepaper is not the normative specification. RFCs define implementation-facing behavior. The whitepaper defines positioning, boundaries, and conceptual role.

For now, the Pallay repo should expose a whitepaper pointer under `docs/whitepapers/`. The canonical publication source remains the `encero.systems` content repository.

This avoids duplicating long-form content while still making the whitepaper part of Pallay's discoverable surface.

## Reference-level explanation

### 1. What Pallay owns

Pallay owns experience-surface concerns:

- page artifacts
- routes
- navigation
- surface contracts
- rendering boundaries
- interaction boundaries
- action surfaces
- interaction evidence

For the initial static site target, only page artifacts, routes, navigation, and static rendering are in scope.

### 2. What Pallay deliberately does not own

Pallay does not own source structure. Models, fields, contracts, identities, and compatibility belong to Incan.

Pallay does not own relational logic. Queries, joins, aggregations, and logical plans belong to InQL.

Pallay does not own execution semantics. Pipelines, workflows, checks, materializations, runtime context, and execution evidence belong to Hees.io.

Pallay does not own system understanding. Semantic relationships, lifecycle, coverage, conformance, blast radius, and durable system evidence belong to Encero Cloud.

Pallay does not own intelligence workflows. Features, training, retrieval, inference, evaluation, and agent behavior belong to Hees.ai.

Pallay consumes governed capability and projects it into surfaces.

### 3. Repository surface

The Pallay repository should follow an InQL-style layout:

```text
__research__/
docs/
  language/
  rfcs/
  whitepapers/
  vision.md
  architecture.md
  page-model.md
  content-adapter.md
examples/
  encero.systems/
scripts/
src/
  core/
  cli/
  markdown/
  static/
tests/
  fixtures/
```

This layout keeps implementation source, examples, RFCs, language docs, research, and whitepaper surface separate.

### 4. Initial source boundaries

| Source area | Responsibility |
| --- | --- |
| `src/core` | Surface model, page model, route model, navigation model |
| `src/cli` | Commands such as `pallay build` |
| `src/markdown` | Markdown/frontmatter content adapter |
| `src/static` | Static site output adapter |

These are source boundaries, not final package names.

### 5. Initial page artifact

The initial page artifact should be approximately:

```text
Page
  -> title
  -> status
  -> audience
  -> category
  -> canonical_slug
  -> source_path
  -> body
  -> outbound_links
  -> derived_navigation
```

Derived fields must not overwrite canonical content meaning.

### 6. First target: encero.systems

The first target content layout is:

```text
encero.systems/
  content/
    system-model/
    whitepapers/
    research-notes/
    glossary/
    references/
  website/
    sitemap.md
    navigation.md
    page-model.md
    design-principles.md
```

Pallay should be able to consume this layout and produce a navigable static site.

### 7. Whitepaper surface

The Pallay documentation surface should include:

```text
docs/whitepapers/
  README.md
  pallay.md
```

`docs/whitepapers/pallay.md` should point to the canonical whitepaper in `encero.systems` instead of copying the full text by default.

If later tooling supports generated mirrors, the Pallay repo can include a generated or synchronized copy. Until then, the pointer avoids drift.

## Future RFC areas

Likely follow-on RFCs:

1. Page artifact and route registry
2. Markdown/frontmatter adapter
3. Static output adapter
4. CLI command model
5. Navigation derivation
6. Link validation and source traceability
7. Surface contracts
8. Interaction model
9. Action boundaries and evidence
10. Pallay language syntax

The order matters. The first implementation should prove the content-to-page-to-route path before defining interaction syntax.

## Open questions

- Should Pallay eventually mirror whitepapers from `encero.systems` into local generated docs?
- Should route derivation be driven entirely by `canonical_slug`, or should `website/sitemap.md` also be authoritative?
- What is the minimal Incan representation for a `Page` artifact?
- How much Markdown parsing should be native versus delegated?
- When should Pallay gain an interaction model beyond static pages?

## Decision

Pallay's initial charter is accepted as:

```text
Pallay is the governed experience surface layer.
It is built in Incan, with Incan, and for Incan.
Its first target is rendering encero.systems from canonical content.
The Pallay whitepaper is part of the project surface, but RFCs define implementation behavior.
```
