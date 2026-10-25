---
title: Pallay authoring and publication
description: A diagram rendered by Pallay explains its own documentation boundary.
tags: [architecture, diagrams]
---

# Pallay authoring and publication

This figure is authored as a `pallay` Markdown fence and rendered by the existing Incan diagram engine during the documentation build. It uses no Mermaid renderer and no image-generation service.

```pallay
diagram "Pallay authoring and publication"
describe "Markdown passes through a replaceable parser into Incan-owned document policy. Incan authoring feeds Pallay projection profiles; static and browser profiles exist while native support remains planned."
theme steel

source markdown "Markdown" "CommonMark / GFM"
service parser "markdown-rs" "Replaceable dependency"
process adapter "Document adapter" "Incan policy + components"
source incan "Incan authoring" "Surface + bindings"
process weave "Pallay projection" "Document / Weave profiles"
output static "Static publication" "HTML + assets + receipt"
output browser "Browser profile" "Document + interaction"
output native "Native / Omerus" "Planned target"

group pallay "Pallay · Incan-owned semantics" adapter weave
accent adapter
accent weave
treatment parser external
treatment native external

connect markdown -> parser "PARSE"
connect parser -> adapter "ADAPT"
connect adapter -> weave "COMPOSE"
connect incan -> weave "AUTHOR"
connect weave -> static "PUBLISH"
connect weave -> browser "LOWER"
connect weave -> native "PLANNED" dependency
stroke weave -> native dashed
```

## The dependency does not define the product

The parser supplies standard Markdown mechanics. Incan owns the adapter, custom components, metadata, headings, navigation, search ranking, diagrams, validation and publication. A parser replacement should affect that adapter rather than the authored site or custom rendering components.

The current implementation bridges standard parsing through structured HTML nodes. A richer source-position-preserving Markdown AST adapter can replace that private bridge without making Rust types the public authoring API.

The projection box groups Pallay's document and Weave profiles at an architectural level. It is not a claim that the Markdown builder invokes the Weave reducer or implements its governed operation semantics.

## Direction and current support

Static publication and the browser document profile have executable implementations. They do not imply completion of all Weave semantics or the Pallay 0.1 release gates. Native/Omerus support remains planned. [The roadmap](../roadmap.md) retains the complete target contract.

The diagram is an architectural overview. It deliberately leaves out application adapters, deployment topology, content generators, internal caches and toolchain packaging. Its parser-to-adapter edge shows a dependency boundary, not an authorization boundary.
