# Pallay

Pallay is the governed experience surface layer for Encero.

It consumes canonical content, semantic definitions, system context, and governed capability, then projects them into human and programmatic interaction surfaces.

## Initial scope

The first Pallay use case is rendering `encero.systems` from canonical Markdown content.

Initial target:

```text
Markdown/frontmatter content
  -> content adapter
  -> typed page model
  -> route registry
  -> static site output
```

## Boundary

Pallay consumes meaning. It does not define meaning.

```text
encero.systems -> canonical content
Pallay         -> projection/runtime layer
```

Pallay should not become a semantic source of truth, metric definition layer, query layer, execution engine, or governance engine.

## Repository layout

```text
docs/
  vision.md
  architecture.md
  page-model.md
  content-adapter.md
examples/
  encero.systems/
packages/
  pallay-core/
  pallay-cli/
  pallay-markdown/
  pallay-static/
```

## Deferred

No implementation framework is selected yet. Package folders are boundary placeholders until the first executable implementation is designed.
