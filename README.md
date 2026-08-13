# Pallay

Pallay is the governed experience surface layer for Encero.

It is intended to be built like IncQL: in Incan, with Incan, and for Incan. Pallay should therefore follow the same source-first repository shape rather than a generic package-workspace layout.

Pallay consumes canonical content, semantic definitions, system context, and governed capability, then projects them into human and programmatic interaction surfaces.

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

## Source boundaries

| Source area | Responsibility |
| --- | --- |
| `src/core` | Surface model, page model, route model, navigation model |
| `src/cli` | Commands like `pallay build` |
| `src/markdown` | Markdown/frontmatter content adapter |
| `src/static` | Static site output adapter |

## Deferred

No executable implementation is selected yet. The repository is shaped for an Incan implementation, but the current files are boundary placeholders until the first implementation RFC lands.
