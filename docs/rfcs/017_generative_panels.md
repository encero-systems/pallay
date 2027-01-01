# Pallay RFC 017 — Generative panels

- **Status:** Draft
- **Created:** 2026-12-23
- **Author(s):** Pallay contributors
- **Related:** RFC 000, RFC 001, RFC 003
- **Issue:** -
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan 0.6 browser profile
- **Shipped in:** -

## Summary

An application can offer a small library of controls to a generator. The generator selects controls, orders them and supplies plain text. The application supplies their implementation and decides which effects are allowed.

## Core model

```incan
library = PanelLibrary(offers=[
    PanelComponent(key="compare", hint="Offer two titles.", arguments=["left","right"], required=true),
    PanelComponent(key="context", hint="Show the saved title.", arguments=[]),
])
guide = library.guide()?
schema = library.schema()?
```

A host calls library.decode on a complete response to obtain a PanelProgram with a summary and an ordered list of PanelBlock values. Each wire block contains a component key and a values object with named string fields. Decoding resolves the values to a list in declaration order. The host checks the program before constructing any controls.

## Motivation

Authors should be able to ask for a comparison and get two editable fields with accessible names and ordinary keyboard behavior. Generated text must never grant the ability to save, publish or navigate.

## Goals

- Derive generator instructions, schema and runtime checks from one scoped library.
- Preserve host ownership of identity, rendering and activation.
- Allow deterministic replay without a generator.

## Non-goals

Provider selection, streaming partial elements, domain mutations, authorization policy and durable storage stay with the host.

## Guide-level explanation

For a panel named choices the application supplies a surface named choices-compare. It may also supply choices-context if requested. The host displays the summary as escaped text and passes the surfaces to library.render. The resulting group uses the proposed order. Changing that order leaves each control's identity intact.

## Reference-level explanation

Offer 1–16 distinct keys of 1–40 lowercase ASCII letters, digits or hyphens. Every offer needs a nonblank hint and 0–16 distinct argument names following the same naming rules. Each component may appear once. Every required component must appear. A program needs a nonblank summary of up to 500 characters and at least one block. Values must be nonblank strings. A component can lower its per-value limit from 1,000 characters to any positive length. The schema, guide and runtime check share the same limit.

The transport schema excludes additional properties. Runtime checks apply to the decoded program. Unrecognized wire data must never supply behavior. A renderer must accept exactly one host-created slot per requested block, named with the panel ID, a hyphen and the key. Surfaces use ordinary Weave validation and escaping. Hosts must never interpret generated strings as markup, attributes, action identifiers or executable instructions.

Bind a saved proposal to its originating selection and revision. Recheck authority and domain constraints on submission, even when a panel has already rendered. A generated panel carries no right to mutate data.

## Compatibility and migration

Existing surfaces and transitions are unchanged. Applications can adopt a panel alongside a fixed form using the same domain operations.

## Diagnostics and validation

Reject incomplete, repeated, unknown or incorrectly bound controls before rendering the group. Return an error to the host. A host should preserve the last valid document and offer recovery.

## Open questions

- Should future profiles support repeated instances with separate identities?

## Decision

Acceptance would establish the finite library and the boundary between proposed content and host behavior.
