# ADR 005: Pallay v0.1 is scenario-broad and target-narrow

- **Status:** Accepted
- **Date:** 2026-08-16

## Context

An earlier release plan treated documentation, landing sites, dashboards, authentication, notebooks, and editorial systems as successive Pallay identities. That would postpone major parts of Weave and allow the first target to determine the architecture. Pallay v0.1 also needs enough target depth to build representative Minutary and Encero AI Workbench slices.

## Decision

Pallay v0.1 must turn the experience pressures established by fifteen design test-drive scenarios into an executable conformance corpus through Surface, Consequence, and Binding, while supporting a deliberately limited initial target family.

The initial target profiles are:

- static web publication;
- interactive browser application;
- native desktop through Omerus.

The v0.1 proof set includes:

- Pallay's complete website, including its homepage, documentation, RFCs, whitepapers, search, versioned content, and appropriate interactive examples;
- a real Encero AI Workbench browser slice;
- a real Minutary native slice;
- the cross-target Coconut reference.

## Consequences

- Documentation is a flagship profile, not Pallay's product identity.
- Pallay's website is a first-party conformance product and MUST be created with Pallay and powered by Incan before v0.1 ships.
- Omerus target mechanics are part of the v0.1 dependency graph.
- V0.1 does not ship every domain service; it requires explicit typed ports to them.
- Later releases primarily expand targets, parity, components, adapters, tooling, performance, and compatibility rather than add large missing parts of Weave.
