# Pallay RFC 000: Project charter and Weave architecture

- **Status:** Draft
- **Created:** 2026-08-16
- **Author(s):** Danny Meijer
- **Related:** ADR 001 through ADR 005
- **Issue:** -
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan v0.5.0-dev.46
- **Shipped in:** -

## Summary

Pallay is an Incan-native authored-experience system. It defines how an interface is constructed and what must remain true when that interface observes or acts on the world.

Pallay's composition engine, **Weave**, composes three co-equal dimensions:

- **Surface:** what is constructed and experienced;
- **Consequence:** what must remain semantically true;
- **Binding:** how Surface and Consequence are connected.

This RFC establishes Pallay's charter, ownership boundary, target contract, and v0.1 release shape. It does not freeze the final author-facing vocabulary or detailed APIs of subsequent RFCs.

## Motivation

Interface frameworks commonly make presentation easy while leaving domain identity, authority, retries, freshness, offline behavior, evidence, privacy, and recovery as conventions behind callbacks and state flags. Governance systems commonly model those consequences without providing a coherent way to construct the experience itself.

Pallay treats interface construction and consequence preservation as one authored contract. Targets may realize that contract through different mechanisms, but must not silently erase declared meaning.

## Goals

- Let Incan authors construct complete static, interactive browser, and native experiences.
- Preserve target-neutral experience semantics across lowering.
- Make consequence-bearing behavior typed, explicit, inspectable, and diagnosable.
- Keep domain meaning and authority with the application or responsible adjacent system.
- Support progressive semantic weight from ordinary presentation through governed decisions.
- Make traceability natural without mandating retained telemetry or governance ceremony everywhere.
- Turn the experience pressures established by fifteen design test-drive scenarios into an executable v0.1 conformance corpus.

## Non-goals

- Owning application/domain schemas, rules, workflows, or terminal decisions.
- Replacing databases, query engines, identity systems, schedulers, model runtimes, payment systems, or synchronization protocols.
- Requiring one renderer or runtime for all targets.
- Treating client/server placement as semantic ownership.
- Defining a universal domain relationship vocabulary.
- Freezing custom Pallay syntax before executable ordinary-Incan contracts establish the patterns.

## Core model

```text
Pallay Experience
├── Surface
├── Consequence
└── Binding
        │
        ▼
      Weave
        │
        ▼
target validation and lowering
        │
        ├── static web
        ├── interactive browser
        └── native desktop through Omerus
```

### Surface

Surface MUST represent the authored interface: content, structure, components, regions, layout, navigation, accessibility, interaction patterns, adaptive behavior, appearance, assets, motion, and presentations for ordinary and exceptional states.

Surface MUST remain usable without consequence concepts that the experience does not need. A static callout MUST NOT require authority, operation, or governance declarations.

### Consequence

Consequence MUST represent the semantic requirements that survive experience changes and interaction with the world. The model MUST be able to express, when applicable:

- experience-owned state with independent lifetime and availability;
- identifiable artifact revisions and exact observations;
- projection, observation, candidate, derivation, and decision effects;
- stable semantic operations, distinct delivery attempts, outcomes, and recovery;
- authority and decision facts;
- typed semantic relationships;
- concurrency and temporal requirements per transition;
- disclosure, provenance, trace, and evidence requirements;
- capability and semantic-port requirements.

The final author-facing names and APIs of these contracts MAY be refined by later RFCs.

### Binding

Binding MUST connect independently meaningful Surface and Consequence elements. It MUST remain possible to inspect which state, artifact, observation, effect, operation, authority, outcome, relationship, capability, or port substantiates a surface claim.

A label, callback, redirect, loading flag, target event, or network success MUST NOT by itself establish semantic authority or a domain outcome.

## Ownership

### Domain and application

The application or domain owns its meaning, rules, invariants, artifacts, reconciliation policy, and authorities. Pallay MUST NOT redefine those semantics.

### Pallay

Pallay owns Surface, Consequence, Binding, experience validation, diagnostics, inspection, target requirements, and lowering policy.

### Targets and adjacent systems

Targets, runtimes, standard libraries, application services, and infrastructure supply mechanisms. Mechanism and placement MUST NOT imply semantic ownership.

Pallay integrations MUST preserve these companion boundaries:

- IncQL owns backend-neutral logical query, plan, transformation, and materialization semantics; physical binding and execution remain downstream.
- IncQL-DB is the intended owner of typed durable-storage mechanics where it is eventually implemented and adopted.
- Hees.ai owns governed model, Package, and runtime facts within its declared boundary, not arbitrary application decisions.
- Omerus is the designated owner of interactive target mechanics. The v0.1 Omerus integration MUST provide those mechanics without acquiring Pallay semantics, application persistence, synchronization truth, query meaning, reconciliation policy, authentication policy, or domain authority.

## Semantic invariants

### Experience state and artifact promotion

Experience state belongs to the experience. Lifetime and availability are independent. Cross-device continuity MUST NOT alone promote state to a domain artifact.

Information becomes an artifact when an application or domain gives it independently addressable identity on which another actor or system may rely.

### Artifact existence and admission

An artifact MAY exist before central synchronization or admission. Candidacy, evidence, derivation, correction, supersession, and admission are relationships or decisions involving artifacts; they are not stages that decide whether the source artifact is real.

### Operations and retries

A semantic operation MUST retain one identity across retries. Delivery attempts MUST be independently identifiable. An unknown result MUST be presented as an experience recovery condition rather than a fabricated domain decision.

Reconciliation of a completed operation MUST re-observe the original authoritative result rather than manufacture a second decision.

### Relationships

Every consequence-bearing relationship visible to Weave MUST be typed. Arbitrary string predicates MUST NOT define semantic relationships.

Relationship types MAY be extended by Pallay, profiles, or domains. Their contracts MUST declare legal endpoint kinds and the preservation and validation consequences relevant to lowering.

This RFC does not select the final relationship authoring syntax or decide whether dedicated contracts such as candidate binding are implemented as relationship profiles.

### Traceability and governance

Consequence-bearing interactions MUST have semantic identity, correlation and causation, an outcome boundary, and an explicit observation and retention posture.

Pallay MUST NOT require retained clickstream telemetry for traceability. Applications MAY choose no retention or privacy-preserving retention according to policy.

Governance is optional globally. An experience claiming an authoritative state MUST bind that claim to its responsible authority and supporting decision facts.

### Concurrency and time

Concurrency semantics MUST attach to a transition rather than to an entire product, record, or container. Accumulating evidence, exclusive linearization, and explicit commutative combination MUST NOT describe the same state-bearing transition simultaneously.

Capture, validity, effective, observation, freshness, and decision time MUST remain distinguishable when the experience depends on those distinctions.

## Target contract

A target MUST declare the capabilities and semantic ports it can bind. Before lowering, Pallay MUST be able to diagnose a target that cannot preserve required behavior.

A target MUST NOT silently discard an authored authority, privacy, provenance, accessibility, temporal, relationship, or recovery requirement.

Server and client placement MAY differ by target. That placement MUST NOT fork the canonical experience semantics.

## V0.1 release contract

Pallay v0.1 is scenario-broad and target-narrow.

Pallay v0.1 MUST turn the fifteen design test-drive scenarios into an executable conformance corpus. An Incan author MUST be able to use Weave to construct experiences satisfying their recurring pressures, express the required consequences, bind Surface and Consequence, supply domain behavior behind typed ports, validate the target, lower the experience, and inspect the result.

The initial target profiles are:

- static web publication;
- interactive browser application;
- native desktop through Omerus.

V0.1 MUST include representative real slices from Encero AI Workbench and Minutary and a cross-target Coconut reference. Pallay's complete website—including its homepage, documentation, RFCs, whitepapers, search, versioned content, and appropriate interactive examples—MUST be authored with Pallay and powered by Incan. A separate conventional marketing shell around Pallay-generated documentation does not satisfy this requirement.

Pallay v0.1 does not need to supply every domain service behind those experiences. It MUST keep those dependencies explicit and typed.

## Compatibility and migration

Markdown, MkDocs Material, mdBook, browser frameworks, egui/eframe, and other ecosystems MAY be compatibility references or implementation substrates. They MUST NOT become Pallay's semantic source of truth.

Existing Python documentation sites MAY remain regression oracles during migration. Byte-identical output is not required where Pallay preserves the intended information architecture, behavior, accessibility, and visual identity.

## Diagnostics and inspection

Pallay diagnostics SHOULD explain the semantic requirement that cannot be satisfied. “Target lacks secure storage for durable principal-private state” is preferred to an unqualified “component unsupported.”

Inspection MUST be able to expose Surface, Consequence, Binding, delegation, target realization, and declared omission or degradation without relying on internal renderer details.

## Open questions

- What author-facing Incan vocabulary best expresses Surface, Consequence, and Binding?
- Which relationship contract API preserves strong typing without proliferating unrelated graph systems?
- What is the exact minimum Omerus target contract for v0.1?
- Which conformance receipts or artifacts prove that a target preserved a woven experience?

## Decision

Acceptance of this RFC establishes Pallay's charter, Weave's three-dimensional architecture, the ownership and target boundaries, typed semantic relationships, traceable-by-construction behavior with optional governance, and the scenario-broad, target-narrow v0.1 release direction.
