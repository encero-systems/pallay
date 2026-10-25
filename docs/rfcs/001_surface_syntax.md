# Pallay RFC 001: Executable Surface Composition

- **Status:** Draft
- **Created:** 2026-10-20
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, RFC 002, RFC 003, RFC 016
- **Issue:** -
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan 0.5.1; Pallay 0.1 draft architecture
- **Shipped in:** -

## Summary

Authors construct reusable Surface components in ordinary Incan. Surface is a semantic tree with stable identities, content, accessible names and appearance intent. Targets may lower that tree to HTML, CSS and JavaScript; those formats do not become separate application-authoring languages.

## Core model

```text
Incan component functions -> SurfaceNode tree -> woven Experience -> validated target plan
```

## Motivation and goals

Course material, an operations workspace and a native capture experience need a common composition boundary without inheriting a JavaScript framework's component lifecycle. Composition must be usable before custom vocabulary exists, and bindings must remain inspectable after lowering.

## Guide-level explanation

An ordinary Incan function may return `SurfaceNode` or compose other functions. `group`, `text_node` and `button` are initial conveniences; records remain directly constructible. Node identities must be unique inside an experience. Reusing a component requires the caller to give each instance a distinct identity prefix.

`NodeKind` expresses semantic content and controls: headings, text, paragraphs, activation, value controls, tables, code, disclosure, links and structured graph geometry. This is an initial executable set, not a final component catalog. Content is text; authors cannot supply raw HTML or an executable script through a node.

## Reference-level explanation

- An experience must have an identity, title and root Surface.
- Nodes must have nonempty unique identities. Bindings must address those exact identities.
- Controls must have usable accessible names. Value controls require explicit labels; activation controls may use their text content as a name.
- A browser target must preserve semantic control behavior and keyboard activation. A static target must not pretend to preserve interactions by emitting inert controls as a successful interactive projection.
- Appearance may be declared by the author in Incan strings/resources and lowered to target CSS. Appearance names are references, not arbitrary JavaScript.
- Text and attribute content must be escaped by the lowerer. Event handler attributes and executable URLs must not be an authoring escape hatch.
- Graph geometry may lower to SVG; this does not claim a complete graph layout, pan/zoom or native graph adapter.
- Targets must reject unsupported intent or select an explicitly authored alternative. They must not silently omit it.

The first executable model is in `src/weave/contracts.incn`; it specializes the semantic laboratory rather than superseding every existing record in `src/core/surface.incn`. The old Hello World API remains a comparator during migration. Target-independent layout, adaptive composition, richer accessibility relationships, assets, motion and native equivalents still need fuller contracts. Browser-only attributes are an explicit provisional lowering boundary, not a promise that arbitrary HTML attributes work on every target.

## Compatibility and migration

Existing Incan course and Koheesio authoring informed the component requirements. Separate package consumers test the public import boundary. They do not migrate the existing products or replace their approved interfaces. RFC 016's activity versioning, fallback and admission requirements remain additional obligations, not consequences of merely rendering a lesson.

## Diagnostics and validation

Duplicate identities, inaccessible controls, unknown references and unsafe attributes fail before output. The public lowerer returns diagnostics and no files on failure. Tests must cover observable generated HTML and real control behavior, not only type checking.

## Open questions

- Typed layout/appearance tokens and responsive adaptation across browser and native targets.
- Broader rich content and asset interfaces.
- First-class accessibility relationships and graph interaction requirements.

## Decision

Acceptance would establish ordinary Incan composition and validated semantic Surface as the authoring boundary. It would not accept the initial primitive list as complete v0.1 coverage.

## Existing-template browser compatibility profile

A rich existing Incan product may compose a `DocumentPage` from structured HTML/SVG nodes. An existing authored template must be parsed into those nodes before lowering; it must not become an opaque raw-HTML or executable-script escape hatch. Script/style elements and executable attributes are not template nodes. JSON resources, stylesheets and registered target mechanisms are declared separately.

This profile must preserve the product's authored structure, semantics, accessibility text and asset identity. It may supply server-rendered projections and reusable browser component mechanisms, with application field/gesture/port declarations authored in Incan. Browser request mechanics must not infer domain authority, fabricate unavailable measurements or substitute fixture values for real records. Commands remain explicit external-adapter requests; this compatibility profile must not claim semantic v2 decision/reconciliation or complete v0.1/native conformance.

The concrete authoring and runtime boundary is described in [document-products.md](../architecture/document-products.md). The ordinary executable Weave path and its stronger semantic validation remain separate and unchanged.
