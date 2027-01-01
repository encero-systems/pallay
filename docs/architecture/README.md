# Pallay architecture decisions

This directory records durable architectural decisions derived from Pallay's canonical [positioning paper](../whitepapers/pallay.md). ADRs capture accepted boundaries and invariants; RFCs define normative user-facing behavior and contracts.

| ADR | Decision | Status |
| --- | --- | --- |
| [001](decisions/001-weave.md) | Weave composes Surface, Consequence, and Binding | Accepted |
| [002](decisions/002-ownership-and-placement.md) | Domain, Pallay, and target ownership remain distinct from placement | Accepted |
| [003](decisions/003-traceability-and-governance.md) | Consequence-bearing behavior is traceable by construction; governance is locally required by claims | Accepted |
| [004](decisions/004-typed-semantic-relationships.md) | Weave relationships are typed and extensible | Accepted |
| [005](decisions/005-v0-1-release-shape.md) | Pallay v0.1 is scenario-broad and target-narrow | Accepted |

Open API and vocabulary questions belong in Draft RFCs, not in accepted ADRs.

[Portable projects and production tools](portable-projects.md) describes proposed product boundaries and a worked example for contributors.


The [executable Weave foundation](executable-weave.md) describes the current module/target implementation and its remaining release boundaries.
