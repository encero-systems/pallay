# Pallay RFC 000: Project Charter and Surface Model

- **Status:** Draft
- **Created:** 2026-04-28
- **Author(s):** Danny Meijer
- **Related:** Pallay whitepaper
- **Issue:** -
- **RFC PR:** -
- **Written against:** Incan v0.2 direction
- **Shipped in:** -

## Summary

Pallay is the governed experience surface layer for Incan-based systems.

It is intended to be built in Incan, with Incan, and for Incan. Pallay consumes canonical content, semantic definitions, system context, and governed capability, then projects them into human and programmatic interaction surfaces.

This RFC establishes Pallay's initial project charter, repository surface, documentation surface, layer boundaries, and first implementation target: rendering canonical Markdown content into governed surface artifacts.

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

For the first static surface use case, this narrows to:

```text
Markdown/frontmatter content
  -> Markdown adapter
  -> page artifact
  -> route registry
  -> static site output
```

The first implementation target is intentionally small. The repository shape should still reflect the long-term role: Pallay is not a JavaScript rendered surface framework. It is an Incan-native project and should use a source-first repository shape.

## Motivation

Incan-based systems need a consumption layer that can preserve meaning when governed capability becomes an experience. Dashboards, apps, APIs, assistants, embedded workflows, approvals, and exports are not neutral presentation details. They are where people and systems make decisions.

A surface that helps a user make an unsafe decision has failed, even if the UI behaved as implemented.

Pallay exists to make experience surfaces explicit, typed, inspectable, and eventually governed by the same preservation model as the rest of the system.

The immediate need is simpler: render canonical Markdown content into a static surface without turning the rendered output into the canonical source of truth. This first target gives Pallay a concrete surface while preserving the larger design space.

## Goals

- Establish Pallay as the governed experience surface layer.
- State that Pallay is intended to be built in Incan, with Incan, and for Incan.
- Align Pallay's repository shape with a source-first Incan-native layout.
- Define the initial surface model at the level of content, page artifacts, routes, and static output.
- Treat the Pallay whitepaper as part of Pallay's project surface without making it the normative implementation specification.
- Establish canonical Markdown content as the first projection input.
- Preserve the boundary between canonical content and rendered rendered output.
- Prevent Pallay from becoming a semantic source of truth, query layer, execution engine, or governance engine.

## Non-goals

- Define Pallay syntax.
- Define a component language.
- Define a renderer implementation.
- Select a frontend framework.
- Define interactive dashboards, auth, agents, permissions, or runtime governance.
- Define semantic meaning for metrics, KPIs, ontology terms, or policies.
- Replace `content` as the canonical content repository.
- Replace adjacent structure, logic, execution, system-understanding, or intelligence layers.

## Guide-level explanation

### What Pallay does first

The first usable Pallay target should consume canonical Markdown content and emit a static surface.

The initial command shape is:

```bash
pallay build ./content --out dist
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

### Content is canonical; rendered output is projection

A Pallay-compatible content source owns canonical content:

```text
content/
  system-model/
  whitepapers/
  research-notes/
  glossary/
  references/
```

Pallay consumes that content and projects it into a surface. Pallay must not become the place where the content meaning is redefined.

The rule is:

```text
content is canonical
rendered output is a projection
```

### The whitepaper belongs to the project surface

The Pallay whitepaper explains why Pallay exists. It should be visible from the Pallay repository surface and eventually from the Pallay-rendered rendered surface surface.

The whitepaper is not the normative specification. RFCs define implementation-facing behavior. The whitepaper defines positioning, boundaries, and conceptual role.

For now, the Pallay repo should expose its whitepaper under `docs/whitepapers/` as part of the project documentation surface.

This makes the whitepaper part of Pallay's discoverable surface without making it normative implementation text.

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

Pallay does not own relational logic. Queries, joins, aggregations, and logical plans belong to the relational logic layer.

Pallay does not own execution semantics. Pipelines, workflows, checks, materializations, runtime context, and execution evidence belong to Hees.io.

Pallay does not own system understanding. Semantic relationships, lifecycle, coverage, conformance, blast radius, and durable system evidence belong to the system-understanding layer.

Pallay does not own intelligence workflows. Features, training, retrieval, inference, evaluation, and agent behavior belong to Hees.ai.

Pallay consumes governed capability and projects it into surfaces.

### 3. Repository surface

The Pallay repository should follow a source-first Incan-native layout:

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
  content/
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

### 6. First implementation target: canonical Markdown content

The first implementation target accepts content shaped like:

```text
content/

    system-model/
    whitepapers/
    research-notes/
    glossary/
    references/
  rendered surface/
    sitemap.md
    navigation.md
    page-model.md
    design-principles.md
```

Pallay should be able to consume this layout and produce a navigable static surface.

### 7. Whitepaper surface

The Pallay documentation surface should include:

```text
docs/whitepapers/
  README.md
  pallay.md
```

`docs/whitepapers/pallay.md` should point to the canonical whitepaper in `content` instead of copying the full text by default.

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

- Should Pallay eventually mirror whitepapers from `content` into local generated docs?
- Should route derivation be driven entirely by `canonical_slug`, or should `rendered surface/sitemap.md` also be authoritative?
- What is the minimal Incan representation for a `Page` artifact?
- How much Markdown parsing should be native versus delegated?
- When should Pallay gain an interaction model beyond static pages?

## Decision

Pallay's initial charter is accepted as:

```text
Pallay is the governed experience surface layer.
It is built in Incan, with Incan, and for Incan.
Its first implementation target is rendering canonical Markdown content into governed surface artifacts.
The Pallay whitepaper is part of the project surface, but RFCs define implementation behavior.
```
