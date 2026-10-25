# Pallay RFC corpus reconciliation

**Status:** Proposed disposition for discussion and rewrite  
**Date:** 2026-08-16

## Purpose

The previous RFC 000 through RFC 015 corpus was entirely Draft and grew from a documentation-publication-first architecture. The fifteen-scenario run established a broader north star: Pallay is an authored-experience system, Weave composes Surface, Consequence, and Binding, and v0.1 must be scenario-broad while deliberately target-narrow.

The old Draft bodies have been moved to the maintainer's ignored research archive. This matrix decides what each number should now contribute; it does not silently preserve old Draft claims.

## Disposition matrix

| RFC | Previous focus | Disposition | Replacement responsibility |
| --- | --- | --- | --- |
| 000 | Project charter and surface model | **Rewritten** | Pallay charter, Weave, ownership, target contract, typed relationships, and v0.1 release shape |
| 001 | Surface and page syntax | **Rewritten Draft** | Target-neutral Surface contract and ordinary-Incan authoring model; syntax remains provisional until patterns are executable |
| 002 | Content binding syntax | **Rewritten Draft** | Binding as the typed connection between Surface and Consequence, including state, artifacts, observations, effects, outcomes, and ports |
| 003 | Interaction and action syntax | **Rewritten Draft; broader executable effects pending** | Effects, gesture-level flows, semantic operations, delivery attempts, outcomes, recovery, transition-local concurrency, and temporal requirements |
| 004 | Documentation publication umbrella | **Rewrite and broaden within its target boundary** | Static website and publication profile covering product sites, documentation, RFCs, whitepapers, and reference material, including reproducible builder/source identity and bootstrap requirements, without becoming Pallay's project identity |
| 005 | Markdown compatibility and document graph | **Amend substantially** | Document artifacts and Markdown compatibility behind Pallay-owned structure, diagnostics, provenance, and lowering |
| 006 | Site graph, routes, and navigation | **Amend** | Route and navigation semantics as Surface plus publication/browser target concerns, including canonicalization and diagnostics |
| 007 | Render graph and documentation theme | **Rewrite** | Static-web target rendering for complete websites, theming, assets, accessibility, responsive behavior, and explicit lowering guarantees |
| 008 | Code artifacts and highlighting | **Amend** | Code as typed content/artifact with highlighting and code-intelligence substrates behind a narrow target boundary |
| 009 | Generated content and generator modules | **Rewrite** | Generated artifacts and derivation, with exact inputs and provenance when claimed; generators do not become an untyped extension escape hatch |
| 010 | Validation and diagnostics | **Rewrite and broaden** | Weave validation, semantic diagnostics, inspection, target compatibility, omission/degradation, and conformance evidence |
| 011 | Search corpus and runtime | **Amend** | Search as a typed derived projection and target runtime capability, preserving source identity, disclosure, and freshness requirements |
| 012 | Rich blocks and renderer requirements | **Rewrite** | Rich Surface composition, accessibility alternatives, target requirements, and graceful but explicit adaptation |
| 013 | Publication graph and versioning | **Rewrite** | Publication artifacts, exact reviewed revisions, builder/compiler identity, input and output manifests, content hashes, build receipts, bootstrap provenance, authority, effective time, supersession, correction, and reassessment |
| 014 | Execution contexts and capabilities | **Rewrite and redistribute** | Capabilities, semantic ports, placement, and target bindings remain here; operations, attempts, and outcomes move to RFC 003 |
| 015 | Experience observation, evidence, and analytics | **Split** | Retain privacy and provider boundaries; separate observation from trace retention and governance; treat evidence as a typed relationship rather than an intrinsic record class |

## Required additions

The reconciliation currently exposes four normative gaps that do not fit cleanly into the old documentation-centered numbering:

1. **Experience state, artifacts, and observations** — lifetime and availability; promotion by independent identity; exact revisions; observation and temporal distinctions.
2. **Typed semantic relationships** — typed and extensible relationships, endpoint and revision constraints, evidence/candidate/derivation/correction/supersession profiles, and domain extension.
3. **Traceability, governance, and disclosure** — semantic trace identity, retention posture, locally required governance, privacy-preserving evidence, and authoritative claims.
4. **Target conformance and Omerus boundary** — common target plan, capability declaration, semantic-port binding, validation, inspection, conformance evidence, and Omerus's interactive-mechanics boundary.

The final RFC numbers and whether one gap becomes an umbrella with browser/native children remain design decisions. They should be assigned only after RFC 001 through RFC 003 establish the shared Weave contract.

## Rewrite order

1. RFC 001: Surface.
2. RFC 002: Binding.
3. The state/artifact/observation RFC.
4. RFC 003: effects, flows, operations, outcomes, time, and concurrency.
5. The typed relationships RFC.
6. The traceability/governance/disclosure RFC.
7. RFC 014 and the target-conformance/Omerus RFC.
8. RFC 004 and static-publication children 005 through 013.
9. Browser and native target-profile RFCs if the common target contract requires separate normative profiles.

This order follows semantic dependency rather than old RFC number order.

## Decisions intentionally not made by this matrix

- exact custom vocabulary or syntax;
- a closed relationship ontology;
- whether `CandidateBinding` is publicly retained or becomes a typed relationship profile;
- the final public spelling of derivation;
- the exact Omerus API or native substrate;
- detailed component catalogs;
- application/domain schemas for any conformance scenario.
