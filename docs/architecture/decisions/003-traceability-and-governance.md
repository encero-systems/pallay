# ADR 003: Traceable by construction, governed where claimed

- **Status:** Accepted
- **Date:** 2026-08-16

## Context

Separating “ordinary” and “traceable” experiences would let basic authoring accidentally lose the identities, correlations, outcomes, and recovery context needed to explain consequential behavior. Making governance mandatory everywhere would burden ordinary surface construction and encourage meaningless ceremony.

## Decision

Consequence-bearing Pallay interactions are traceable by construction. They have semantic identity, correlation and causation, an explicit outcome boundary, and an observation and retention posture.

Traceability does not require globally retained clickstream telemetry. Presentation-only transitions may emit nothing, and applications may retain redacted, bounded, local, aggregate, hashed, or identity-only traces according to policy.

Governance is optional globally and locally mandatory when an authored experience claims that something is accepted, admitted, published, booked, paid, signed, reconciled, revoked, or otherwise authoritative.

## Consequences

- Runtime telemetry is not automatically governed evidence.
- Targets must preserve or diagnose an authored governance claim.
- Authorities and decision facts remain supplied by the owning domain or adjacent system.
- Ordinary UI remains lightweight through progressive semantic weight.

