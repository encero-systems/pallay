# Content Adapter

A content adapter reads source content and produces typed Pallay page artifacts.

## Markdown adapter

Initial adapter:

```text
Markdown file
  -> frontmatter
  -> body
  -> source path
  -> page artifact
```

The adapter should validate required frontmatter and preserve the source path for traceability.

## Encero systems adapter target

For the first use case, the adapter should understand the `encero.systems` content layout:

```text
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

## Non-goals

The adapter should not:

- define content meaning
- rewrite semantic definitions
- infer governance policy
- execute queries
- materialize metrics

It only converts canonical content into typed page artifacts.
