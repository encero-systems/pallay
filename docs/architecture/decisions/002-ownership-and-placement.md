# ADR 002: Ownership and placement are independent

- **Status:** Accepted
- **Date:** 2026-08-16

## Context

The scenarios cross browser, server, local-first, native, external-provider, publication, analytical, and agentic boundaries. Assigning semantic ownership from execution location made client state appear authoritative, made Omerus resemble a persistence layer, and risked turning Hees.ai into a generic domain decision engine.

## Decision

Pallay distinguishes semantic ownership, mechanism, and placement.

- The application/domain owns its meaning, rules, invariants, artifacts, reconciliation, and authorities.
- Pallay owns authored Surface, Consequence, Binding, target requirements, diagnostics, and lowering policy.
- Targets, runtimes, standard libraries, application services, and infrastructure supply mechanisms.
- Placement states where a mechanism runs; it does not grant semantic ownership or authority.

Encero companion boundaries are explicit:

- IncQL owns backend-neutral logical query, plan, transformation, and materialization semantics; physical binding and execution remain downstream.
- IncQL-DB is the intended owner of typed durable-storage mechanics where it is eventually implemented and adopted.
- Hees.ai owns governed model, Package, and runtime facts within its defined boundary, not arbitrary domain decisions.
- Omerus is the designated owner of interactive target mechanics. The v0.1 Omerus integration must provide those mechanics without acquiring application persistence, synchronization truth, query meaning, reconciliation policy, authentication policy, or domain authority.

## Consequences

- Frontend and backend are target placements within one canonical experience model.
- A local process may be authoritative; a server process may be non-authoritative.
- Ports and capabilities must be declared separately.
- Pallay cannot absorb adjacent-system semantics merely to simplify a target implementation.
