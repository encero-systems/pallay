# ADR 004: Weave relationships are typed and extensible

- **Status:** Accepted
- **Date:** 2026-08-16

## Context

Candidacy, derivation, evidence, correction, supersession, citation, and admission recur across unrelated scenarios. A generic graph labeled with arbitrary strings would accept misspellings, synonyms, illegal endpoints, and relationships with no declared preservation or validation behavior.

## Decision

There are no semantically meaningful untyped relationships in Weave.

Every consequence-bearing relationship is a typed contract with legal endpoint kinds and declared implementation consequences. Pallay's relationship vocabulary is open: Pallay and domains may define new relationship types without Pallay owning the domain ontology.

The internal storage or inspection substrate may be generic. Arbitrary string predicates are not part of the public semantic contract.

The exact author-facing vocabulary and relationship API remain open for RFC design. Dedicated executable contracts such as candidate binding remain until the typed relationship substrate demonstrates equivalent validation and lowering behavior.

## Consequences

- Edges receive the same type discipline as nodes.
- Evidence remains a relationship, not an intrinsic artifact type.
- Targets can validate exact endpoints, revision requirements, provenance, history, authority, disclosure, and replay obligations declared by a relationship.
- Domains can extend relationship meaning through contracts rather than labels.

