# Page Model

The initial page model should be small and explicit.

## Required source fields

```yaml
title: string
status: draft | directional | placeholder | published
audience: technical | executive | mixed
category: system-model | whitepaper | whitepaper-series | research-note | glossary | references
canonical_slug: string
```

These fields already exist in the `encero.systems` content repository.

## Derived fields

Pallay may derive:

- route
- section
- collection
- navigation position
- previous/next relationships
- publication state
- related content

Derived fields must not overwrite canonical source meaning.

## Minimal page artifact

```text
Page
  -> title
  -> canonical_slug
  -> status
  -> audience
  -> category
  -> body
  -> source_path
  -> outbound_links
  -> derived_navigation
```
