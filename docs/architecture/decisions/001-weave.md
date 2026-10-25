# ADR 001: Weave composes Surface, Consequence, and Binding

- **Status:** Accepted
- **Date:** 2026-08-16

## Context

Fifteen scenario studies exposed two inadequate Pallay identities: a UI toolkit with optional governance metadata, and a semantic/governance system with rendering attached. Every scenario required both real interface construction and explicit preservation of consequence-bearing meaning.

## Decision

Pallay is an Incan-native authored-experience system. Its composition engine is **Weave**.

Weave composes three co-equal dimensions:

- **Surface:** what is constructed and experienced;
- **Consequence:** what must remain semantically true;
- **Binding:** how surface and consequence are connected.

Weave is a proper architectural name, not an acronym, target renderer, or additional graph beside those dimensions.

## Consequences

- Surface construction remains a first-class Pallay responsibility.
- Consequence-bearing actions cannot be reduced to callbacks, flags, or component labels.
- Binding must remain explicit and inspectable.
- Targets may use different mechanics but must diagnose rather than silently discard declared meaning.
- Internal graph or tree representations do not determine the public authoring vocabulary.

