# Architecture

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

## Package boundaries

| Package | Responsibility |
| --- | --- |
| `pallay-core` | Surface model, page model, route model, navigation model |
| `pallay-cli` | Command-line entrypoint for building and inspecting surfaces |
| `pallay-markdown` | Markdown/frontmatter content adapter |
| `pallay-static` | Static site output adapter |

## Boundary rules

- Pallay does not define source structure.
- Pallay does not own relational logic.
- Pallay does not execute data workflows.
- Pallay does not own system understanding.
- Pallay does not define intelligence workflows.
- Pallay does not redefine metrics, KPIs, ontology terms, or policies.

Pallay consumes governed capability and projects it into interaction surfaces.
