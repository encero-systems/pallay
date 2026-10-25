# Pallay RFC 002: Executable Projection Bindings

- **Status:** Draft
- **Created:** 2026-10-20
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, RFC 001, RFC 003, RFC 014, RFC 016
- **Issue:** -
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan 0.5.1; semantic model v2
- **Shipped in:** -

## Summary

Binding connects authored Surface to Consequence. Executable projection bindings provide a typed implementation of local state reads, gesture payloads, state assignments and presentation. The broader binding contract also includes artifact observations, authorities, operations and outcomes; unsupported relationships must fail target validation rather than being recast as local state.

## Core model

```text
Surface affordance -> EventBinding -> semantic flow -> executable Transition
State expressions -> Presentation -> Surface property
```

## Guide-level explanation

Authors declare `StateField` values and `Transition` assignments in Incan, then connect nodes with `EventBinding` and `Presentation`. `experience(...)` derives a local session-only semantic contract. Applications with richer requirements must provide explicit `ExperienceContractV2` semantics and an appropriate target implementation.

Expressions are typed data, not strings containing code. The initial vocabulary includes literals, state, payload, equality, conditional choice, negation, integer addition, text concatenation and readonly authored lookup facts. Components may build and reuse these expressions through normal Incan functions.

## Reference-level explanation

- Every state field must have exactly one corresponding semantic state declaration with the same scalar type. Initial values must satisfy that type.
- Session-local browser state must not claim durable or cross-device recovery.
- Every executable transition must bind a named semantic flow. Every assignment must be permitted by a projection effect in that flow; every such effect must have an assignment.
- Domain observations, candidates, decisions, capabilities and ports require explicit adapters. The initial executable browser profile must reject these when no adapter exists.
- An expression must validate all branches, references, operator arities and types before lowering. A payload reference is invalid in a presentation, since no event exists there.
- Event payload expressions are checked against the target gesture's input type and the transition's declared payload type. Initial value-control gestures provide text; activation provides no ambient value.
- Presentation properties are closed and typed: content, appearance and control value consume text; visibility, disabled and expanded consume flags. Content bindings must not erase composed children. Value and disabled bindings must target compatible controls.
- Duplicate node/property or node/gesture bindings are invalid. Unknown nodes and transitions are invalid.
- Appearance binding replaces the declared appearance name. Authors must include any desired base class in the expression.
- The browser plan must retain semantic contract, transition, state and node identities. Readonly lookup literals are authored facts; they must not be presented as live observations or historical source authority.

## Compatibility and migration

The canonical semantic ownership remains `ExperienceContractV2`. Executable scalar binding is a specialization, not a competing store or domain schema. The course and Koheesio consumers test two independent composition pressures; they do not prove artifact revision binding, governed admission, durable continuity or RFC 016 release conformance.

## Diagnostics and validation

The initial implementation uses `PLY-W` diagnostic families for identity, typing, semantic ownership, presentations and gestures, and `PLY-T`/`PLY-H` for target support and HTML safety. Lowering must return no files on failure. Runtime state shape and payload checks provide an additional boundary; they do not replace pre-lowering validation.

## Open questions

- Typed record/collection payloads and parameterized gestures without repeated scalar specialization.
- Reactive observations of versioned artifacts and binding exact source revisions.
- Full authority/async/outcome and native adapter implementations.

## Decision

Acceptance would establish typed binding validation and explicit semantic ownership. It would not make a local scalar interpreter the complete binding model.
