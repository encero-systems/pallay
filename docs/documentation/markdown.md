---
title: Markdown and Incan extensions
description: Test the documentation profile with real content and custom blocks.
tags: [markdown, extensions]
---

# Markdown and Incan extensions

The standard parser is a replaceable dependency. Its output crosses a private adapter into Pallay's own structured document tree. Custom components and documentation policy stay in Incan.

## Standard Markdown

Paragraphs support **strong emphasis**, *emphasis*, `inline code`, ~~deleted text~~, [links][architecture], and footnotes.[^scope]

> A Markdown document remains readable before it is rendered.

| Input | Owner | Output |
| --- | --- | --- |
| CommonMark / GFM | Standard parser adapter | Structured content |
| Documentation blocks | Incan | Pallay components |
| Diagram fences | Incan diagram engine | Accessible SVG |

- [x] Preserve standard Markdown.
- [x] Keep extension policy in Incan.
- [ ] Complete the full Material compatibility corpus.

## Callouts and disclosure

!!! tip "A visible callout"
    This component is constructed in Incan. It can contain paragraphs, links and nested formatting.

???+ note "Expanded by default"
    Native HTML disclosure works without an application script.

    !!! warning "Nested content"
        A collapsed block should not hide essential instructions from a reader who cannot discover it.

## Content tabs

These use native radio controls and CSS. Arrow keys select a tab after focusing its control. Cross-page synchronization is not implemented yet.

=== "Incan"
    ```incan
    from pub::pallay import parse_markdown

    source = "# Hello\n\nA document with **structure**."
    match parse_markdown(source, "hello.md"):
        Ok(page) => println(page.metadata.title)
        Err(error) => println(error)
    ```

=== "Output"
    A typed page with content, headings, metadata, included-input references and diagnostics.

## Code presentation

The current color layer is lexical and lossless. It is not semantic highlighting and does not certify that an example compiles.

```python
def publish(document, *, strict=True):
    # The documentation builder has an explicit policy.
    return {"title": document.title, "strict": strict, "version": 1}
```

## Extend in our own direction

An Incan consumer supplies a `MarkdownFence` containing a language name, exact source text and a structured node. The same mechanism can register diagrams, release cards, generated API fragments or domain-specific figures. A registered language with a missing rendering result fails explicitly. It does not execute submitted Incan, JavaScript or shell code.

The default metadata reader deliberately accepts a small front-matter profile: `title`, `description`, inline `tags`, and `draft`. It is not a general YAML parser. Snippets must be explicitly declared as build inputs; unknown and cyclic includes fail.

[^scope]: See the [documentation overview](README.md) for current publication boundaries.

[architecture]: architecture.md
