# Architecture

## Implementation posture

Pallay is intended to be built like IncQL: in Incan, with Incan, and for Incan.

The repository should therefore use a source-first layout:

```text
src/
  core/
  cli/
  markdown/
  static/
```

rather than a generic package-workspace layout.

## Initial pipeline

```text
content repository
  -> content adapter
  -> page model
  -> route registry
  -> renderer
  -> output artifact
```

For `encero.systems`, the content repository is the canonical source. Pallay is the projection layer.

## Source boundaries

| Source area | Responsibility |
| --- | --- |
| `src/core` | Surface model, page model, route model, navigation model |
| `src/cli` | Command-line entrypoint for building and inspecting surfaces |
| `src/markdown` | Markdown/frontmatter content adapter |
| `src/static` | Static site output adapter |

## Boundary rules

- Pallay does not define source structure.
- Pallay does not own relational logic.
- Pallay does not execute data workflows.
- Pallay does not own system understanding.
- Pallay does not define intelligence workflows.
- Pallay does not redefine metrics, KPIs, ontology terms, or policies.

Pallay consumes governed capability and projects it into interaction surfaces.
