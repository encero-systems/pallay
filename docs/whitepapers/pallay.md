# Pallay: authored experiences that keep their meaning

**Status:** Canonical positioning paper  
**Date:** 2026-08-16  
**Normative authority:** Informative; Pallay RFCs define normative behavior

This paper states Pallay's accepted architectural direction and v0.1 product commitments. Illustrative type names, structures, and author-facing vocabulary remain provisional unless established by an RFC. Current prototype capability is reported separately in the repository README and implementation evidence.

## Thesis

Pallay is an Incan-native authored-experience system. It lets an author construct an interface and state what must remain true when that interface observes or acts on the world.

Its composition engine is **Weave**. Weave joins three co-equal dimensions:

```text
Pallay Experience
├── Surface
│   └── what people and systems experience
├── Consequence
│   └── what must remain semantically true
└── Binding
    └── how the surface is connected to those consequences
```

A woven experience is target-independent and may be lowered onto different targets without pretending those targets are identical. Static HTML, an interactive browser application, a native Omerus surface, Markdown, PDF, an assistant, or a later target may use different mechanics. What they may not do is silently erase intent, authority, state, accessibility, provenance, privacy, recovery, or another guarantee that the author declared.

Pallay is therefore neither a UI toolkit with governance metadata attached nor a governance framework that happens to render screens. It is the layer where interface construction and consequence-bearing behavior become one inspectable authored system.

## The problem Pallay addresses

Modern products are commonly assembled from separate concerns:

- component trees and styling;
- client state and server state;
- forms and validation;
- queries and subscriptions;
- commands, jobs, and external handoffs;
- authentication and authorization;
- offline persistence and synchronization;
- audit, provenance, and policy evidence;
- target-specific accessibility and interaction mechanics.

The separation is often useful in implementation, but it creates a semantic gap. A button can look authoritative without being bound to an authority. A loading flag can conceal an outcome that is actually unknown. A redirect from a payment provider can be mistaken for payment evidence. A local draft can become shared state without anybody deciding when it gained identity. A target can render a page while silently dropping the accessibility, privacy, or recovery behavior on which the experience depends.

Full-stack frameworks such as Django and Rails demonstrate the value of a coherent application model. Component systems demonstrate the value of composition. Documentation systems such as MkDocs Material demonstrate how much product quality can come from a strong information architecture and extension ecosystem. Analytical and dashboard tools demonstrate the value of reactive data projection. Pallay learns from that cohesion without taking ownership of the application's domain, database, scheduler, identity provider, model runtime, or deployment topology.

The problem is not that those mechanisms are missing. The problem is that the interface rarely has a typed, target-neutral contract tying them together.

## What Pallay owns

Pallay owns the authored experience:

- the content, structure, components, regions, layout, navigation, and actions people experience;
- presentation and experience state;
- accessibility intent, alternatives, focus, keyboard behavior, and adaptive requirements;
- the semantic effects initiated through the experience;
- bindings to artifacts, observations, operations, outcomes, authorities, and relationships;
- capability and semantic-port requirements;
- loading, partial, stale, conflict, denied, unknown, and recovery presentations;
- target capability negotiation, validation, diagnostics, inspection, and lowering policy;
- trace correlation and evidence requirements declared by the experience;
- themes, tokens, assets, motion, and reusable surface patterns.

Pallay does not own the application's subject matter. It does not decide what makes an inspection valid, who may approve a grant, whether a payment has settled, what a query means, how a Package is admitted, or how a coconut lot is reserved. It ensures that an experience claiming those things must bind to the domain owners that do.

## Weave

Weave is Pallay's architectural center, not an acronym and not a fourth graph beside the three dimensions it composes.

```text
                   WEAVE

       Surface      Binding      Consequence
          │            │              │
          └────────────┼──────────────┘
                       │
               woven experience
                       │
          target validation and lowering
                       │
     ┌─────────────────┼──────────────────┐
     ▼                 ▼                  ▼
 static web      browser application   native/Omerus
```

Internally, implementations may use graphs, trees, indexes, registries, streams, or other representations. The public architectural commitment is that the three dimensions remain independently meaningful and are composed explicitly. Pallay must not force surface structure to masquerade as domain semantics, nor reduce semantic consequences to target callbacks.

### Surface

Surface answers: **what is constructed and experienced?**

It includes:

- documents, pages, windows, panels, dialogs, overlays, and routes;
- text, media, code, rich blocks, forms, fields, controls, tables, lists, trees, charts, editors, and canvases;
- information architecture and navigation;
- reusable components and composition;
- responsive, adaptive, and target-sensitive layout;
- focus, keyboard, pointer, touch, voice, and assistive-technology semantics;
- tokens, themes, typography, color, imagery, texture, motion, and assets;
- empty, loading, partial, stale, degraded, denied, conflict, unknown, success, and recovery states.

Surface is first-class. Pallay is expected to be good at constructing ordinary interfaces. A static callout should not need an authority graph, and a local accordion should not need a domain artifact. The semantic model becomes heavier only when the experience makes heavier claims.

### Consequence

Consequence answers: **what must remain true when the experience changes, observes something, or asks the world to change?**

It includes experience state, artifacts and revisions, observations, effects, operations, delivery attempts, outcomes, authority, semantic relationships, time, concurrency, disclosure, recovery, provenance, and evidence requirements.

Consequence is not a universal workflow engine. It captures recurring semantic pressure points so the implementor must make the relevant domain decisions explicit.

### Binding

Binding answers: **how does a surface element participate in a consequence-bearing contract?**

A button is not authoritative because it says “Approve.” A chart is not current because it is animated. A field is not durable because a browser cached its value. Binding connects surface semantics to the exact state, artifact, observation, effect, operation, outcome, authority, relationship, capability, or port that substantiates the experience.

Conceptually:

```text
Approve button
  binds to DecisionEffect
  for InspectionPackage@8
  through ReviewAuthority
  with stable operation identity
  presenting applied, rejected, conflict, and unknown outcomes
```

```text
Meeting title field
  binds to ExperienceState
  lifetime = Durable
  availability = Principal
```

```text
Revenue chart
  binds to Observation[MetricSeries@42]
  and local ProjectionState[SelectedRange]
  while presenting freshness and partial-data facts separately
```

Binding is where Pallay prevents a polished interface from erasing the meaning of the action or information it presents.

## The consequence model

### Experience state

Experience state is state whose semantic ownership belongs to the experience: focus, selection, expansion, unfinished input, local filters, recovery context, and other interface-owned facts.

Its lifetime and availability are independent axes:

```text
Lifetime
  Frame | Session | Durable

Availability
  Instance | Device | Principal
```

`Durable + Principal` may require cross-device synchronization, but crossing a device boundary does not by itself create a domain artifact. The semantic test is whether anything outside the experience relies on the state having an independently addressable identity.

> If the value may disappear with this experience without violating another actor's or application's expectations, it may remain experience state. If another actor or domain relies on an independently addressable identity, it is an artifact owned by that application or domain.

### Artifacts and revisions

An artifact is an identifiable unit of information. A revision identifies a semantic state of that artifact. Documents, result sets, images, evidence captures, drafts, candidates, publications, decisions, receipts, and domain records may all be artifacts when the relevant application or domain gives them identity.

Artifact existence does not depend on a central server admitting it. A photograph captured successfully while offline may already be an artifact with capture provenance. It can simultaneously be:

- a valid local capture artifact;
- a candidate for an inspection package;
- not yet admitted as evidence for a review decision.

Those are relationships and decisions, not stages of becoming real.

A semantic correction creates a new revision when the changed information could alter another actor's conclusion, policy evaluation, decision, or historical reconstruction. Infrastructure bookkeeping does not automatically create semantic revisions.

### Observations

An observation is the experience receiving an exact artifact revision under a particular observation context. The model preserves distinctions among:

- artifact revision or source revision;
- valid or effective time;
- capture or event time;
- observation time;
- freshness;
- decision time.

An animated chart, a cached view, and an authoritative current result are not equivalent. Targets may choose how to present freshness, but may not silently invent it.

### Effects and flows

The current architectural categories are:

| Effect | Meaning |
| --- | --- |
| Projection | Change experience-owned state or presentation without creating an external artifact or requesting an authoritative transition |
| Observation | Obtain an existing artifact revision through a semantic port |
| Candidate | Produce an artifact for a declared admission boundary without claiming admission |
| Derivation | Produce a new identifiable artifact from exact identifiable inputs without inherently claiming admission or authority |
| Decision | Request an authority-owned transition and observe its decision artifact |

`Derivation` is an accepted semantic category, demonstrated by redaction, translation, computation, and publication generation. `DerivationEffect` remains a provisional author-facing name until the executable contract and vocabulary design settle it.

One gesture may initiate a flow containing several interactions. Each interaction crosses one primary semantic effect boundary. Pallay must not split a domain-owned atomic operation into artificial steps merely to satisfy its internal model.

### Operations, attempts, outcomes, and recovery

A semantic operation retains one identity across retries. Each delivery attempt has a distinct identity. An unknown outcome is an experience recovery condition, not a fabricated domain decision.

```text
OperationEnvelope
  stable operation identity
  exact subject and base revision
  correlation and causation

DeliveryAttempt
  distinct attempt identity
  operation identity
  attempted_at

OperationOutcome
  applied | rejected | conflict | unknown
  observed decision identity when available
  recovery instruction
```

If a response is lost, retrying or reconciling the operation should re-observe the original authoritative result. The experience must not manufacture a second decision merely to explain transport recovery.

### Typed semantic relationships

Weave is an open, typed semantic graph. Consequence-bearing nodes and relationships both participate in its type discipline.

The public model will not use arbitrary predicates such as:

```incan
Relationship(predicate="candidate_for", source=proposal, target=review)
```

That representation would permit typos, synonyms, invalid endpoints, and unstated preservation rules. A target could not know which revision, provenance, authority, disclosure, history, or replay requirements belong to the edge.

Instead, every semantic relationship is a typed contract. Candidate-for, derived-from, evidence-for, corrects, supersedes, cites, or a domain-defined relationship may share an internal substrate, but each declared relationship states legal endpoint kinds and the consequences a target must preserve.

The author-facing vocabulary is intentionally not fixed here. It may eventually use functions, typed profiles, declarations, or Incan vocabulary support. The durable rule is:

> There are no semantically meaningful untyped relationships in Weave.

Evidence is therefore relational, not an intrinsic artifact class. The same photograph may be evidence for one review, irrelevant to another, and a candidate for a third boundary. Candidate binding likewise remains a dedicated executable contract until a typed relationship substrate proves equivalent validation and lowering behavior.

### Supersession and reassessment

Supersession changes what may be observed as current. It does not rewrite what was previously observed, decided, or published.

When a dependency is corrected or superseded, downstream artifacts and decisions may require informational notice, reassessment, amendment, republication, or revocation according to domain policy. Pallay preserves and presents that condition; the domain decides what it means. Revocation is a new authoritative decision, never a mutation of history.

## Traceable by construction, governed where claimed

Pallay merges the “ordinary” and “traceable” paths. Consequence-bearing interactions have semantic identity, correlation and causation, an outcome boundary, and an explicit observation and retention posture by construction.

Traceability is not synonymous with retained clickstream telemetry. A presentation-only interaction may emit nothing. Sensitive behavior may retain only identifiers, hashes, bounded aggregates, redacted facts, or local traces according to application policy. Runtime observations are not automatically governed evidence.

Governance is optional globally and locally required by an authored claim. If an experience presents something as accepted, admitted, published, booked, paid, signed, reconciled, revoked, or otherwise authoritative, it must bind that claim to the responsible authority and the supporting decision facts.

This makes governance natural without forcing every component to carry a mandatory policy ceremony.

## Concurrency and time belong to transitions

For a transition requiring exclusive coordination, the responsible authority establishes the accepted outcome and, where required, an ordering among competing intents. Other attempts observe that outcome or a conflict rather than independently establishing another authoritative result. A shared-ticket assignment therefore produces one accepted assignee; the competing attempt observes that result or a conflict.

Offline evidence is different. A central service cannot reserve knowledge of a report that has not arrived. Two inspectors may independently capture valid facts about the same subject, reconnect at different times, and then require reconciliation. The first upload does not make the later evidence unreal, and the later upload does not rewrite the first decision.

The recurring concurrency contracts are:

| Contract | Consequence |
| --- | --- |
| Accumulating evidence | Preserve every admissible independent fact and reconcile later interpretation |
| Exclusive linearization | One authority orders competing intents; later attempts observe the winner or conflict |
| Explicit commutative combination | Combine results only because the domain declares the operation safe to commute |

These contracts may coexist in one product but never describe the same state-bearing transition simultaneously.

Authoritative deadlines, leases, expiry, validity, capture time, observation time, and decision time remain explicit. A display clock may animate a countdown; it does not become the authority for the deadline.

## Frontend and backend are placements, not separate experience models

It is useful to distinguish frontend and backend mechanisms. It is harmful to split the canonical meaning of the experience along that line.

Consider a website with login, saved state, and sharing:

| Concern | Typical placement | Semantic owner |
| --- | --- | --- |
| Form, navigation, responsive layout, loading and recovery presentation | Frontend target | Pallay-authored Surface |
| Focus, expansion, local filters, unfinished private input | Frontend or synchronized experience state | Pallay ExperienceState contract |
| Authentication mechanism and session transport | Frontend plus identity/backend adapters | Identity system and application |
| Durable shared record | Backend or local-first application store | Application/domain artifact owner |
| Share invitation and access decision | Backend authority | Application/domain authority |
| Query, search, projection, history | Client, server, or both | Semantic query port, potentially IncQL |
| Rendering, events, host access, packaging | Target runtime | Browser runtime or Omerus |

Pallay authors the whole experience contract: what the login and sharing surfaces are, which state is private or durable, what port supplies identity, which operation requests sharing, which outcomes can occur, and how recovery appears. It does not implement the identity provider, database, or application authority by pretending they are UI primitives.

Server/client placement is selected during target planning. A local process may be authoritative for private records. A server may render a preview without publication authority. An external provider may own payment evidence without owning order state.

## Capabilities, semantic ports, and targets

A capability describes what the target environment can do: microphone capture, clipboard access, secure storage, files, notifications, live delivery, local model execution, or another host facility.

A semantic port describes a typed boundary to application or adjacent-system behavior: an IncQL query, Minutary persistence, grant submission, publication authority, Hees admission, reservation authority, or payment evidence.

Placement describes where the mechanism runs. It does not decide semantic ownership.

Targets bind capabilities and ports to concrete mechanisms. A conforming target must diagnose unsupported or lossy realization instead of silently dropping a declared consequence.

## Encero companion boundaries

Pallay is designed to compose with the Encero stack without absorbing it.

### Incan and its standard libraries

Incan is the intended authoring language for Pallay experiences and application/domain code. Standard libraries and direct `rust::` interop provide ordinary capabilities. Pallay should not move user-facing semantics into a hand-authored Rust shadow layer merely because Rust is convenient.

Custom vocabulary may eventually improve authoring, but vocabulary must be cast over an executable semantic contract rather than used to discover the contract. Until Incan can author the required vocabulary natively, ordinary typed Incan remains the source of truth.

### IncQL and IncQL-DB

IncQL owns backend-neutral logical query, plan, transformation, and materialization semantics, including differences, histories, freshness, and provenance where adopted. Physical binding and execution remain downstream in sessions, adapters, and runners. IncQL-DB is the intended typed durable-storage boundary for appropriate local and embedded uses; this positioning does not claim that the database already exists. Pallay declares and binds semantic ports to those facilities; it does not copy their query, execution, or storage semantics.

### Hees.ai

Hees.ai owns governed model, Package, and runtime facts within its defined boundary: validation, admission, Content DNA, selected memory, findings, model/runtime evidence, and receipts. Pallay can present candidates, findings, evidence, review, and recovery, but a model output does not become an application decision merely because Hees produced or admitted it.

### Omerus

Omerus is Pallay's companion library for interactive target mechanics. It may provide render/update loops, host bindings, input and accessibility hooks, event delivery, packaging, and runtime observations.

Omerus does not own Pallay's surface or consequence semantics. It also does not own application persistence, query meaning, synchronization truth, reconciliation policy, authentication policy, or domain authority.

Static and transformational projections may require no Omerus runtime.

## Pallay v0.1: scenario-broad, target-narrow

Pallay v0.1 is not a documentation tool that later grows dashboards, authentication, notebooks, and applications as unrelated feature stacks. It establishes Weave end to end first.

> Pallay v0.1 must turn the fifteen design test-drive scenarios into an executable conformance corpus: an Incan author can construct the experiences, express their consequences, bind the two, supply domain behavior through typed ports, lower them to supported targets, and inspect what the results preserve.

This does not mean Pallay ships every database, identity provider, scheduler, model runtime, payment service, synchronization protocol, or domain application. Those are supplied behind explicit contracts.

For every conformance scenario, v0.1 must support:

1. complete interface construction;
2. consequence semantics without opaque target escape hatches;
3. bindings to state, artifacts, observations, effects, operations, outcomes, authorities, and relationships when required;
4. capability and semantic-port declaration;
5. domain implementations behind those ports;
6. target validation before lowering;
7. lowering and execution on an initial target profile;
8. inspection of what was constructed, delegated, derived, observed, decided, omitted, or degraded.

### Initial target profiles

The initial target family is deliberately limited but not web-only:

1. **Static web publication** — HTML/CSS and assets for complete websites, documentation, whitepapers, RFCs, reference material, and other publication surfaces. Markdown remains an input/output compatibility surface where useful; MkDocs Material is the documentation feature and UX benchmark, not Pallay's runtime architecture.
2. **Interactive browser application** — HTML/CSS/MJS with the state, effects, live observations, authority handoffs, recovery, accessibility, and inspection needed for a real Encero AI Workbench slice.
3. **Native desktop through Omerus** — initially focused on the mechanics required by a real Minutary slice, with egui/eframe as a plausible substrate rather than Pallay's public semantic model.

This is more expensive than a static-web-only v0.1, but it is necessary to prove the target-neutral contract before Pallay's architecture accidentally becomes a web documentation abstraction. Target depth is still constrained: later releases expand platforms, parity, component coverage, adapters, performance, and packaging rather than adding the missing half of Weave.

## Four proof surfaces

### Pallay's own website

Pallay's complete first-party web presence is the primary dogfood product, not a separately built marketing shell around Pallay-generated documentation. One Pallay-authored experience should produce:

- the visual homepage and product story;
- documentation, language reference, whitepapers, RFCs, and Roadmap;
- navigation, responsive behavior, accessibility, code presentation, rich blocks, search, and versioned content;
- interactive examples, contract inspection, or a Weave explorer where browser behavior adds genuine value;
- publication provenance and a visible build identity.

The site may combine static and interactive browser projections, but its source of semantic truth remains Pallay authored in Incan. MkDocs Material, mdBook, or a conventional web framework may inform compatibility and implementation choices; none may own the site's information architecture, components, behavior, or publication model.

The v0.1 site should be able to state, literally and truthfully:

> Created with Pallay. Powered by Incan.

### Encero AI Workbench

The Workbench proof should exercise a real product lane:

```text
source intake
  -> candidate inspection
  -> validation or admission boundary
  -> findings and evidence
  -> exact outcome and receipt presentation
```

It proves dense browser composition, forms and editors, queries, candidates, governed boundaries, external authority, partial and unknown outcomes, and inspectable provenance. Workbench remains a non-authoritative authoring and review surface; Hees.ai and application services retain their defined authority.

### Minutary

The Minutary proof should exercise a real native lane:

```text
local capture
  -> durable principal-private state
  -> collection, search, and selection
  -> artifact inspection
  -> capability denial and recovery
```

It proves native composition, keyboard and accessibility behavior, local-first persistence ports, host capabilities, optional assistance, privacy, and Omerus target mechanics without assigning storage or query semantics to Omerus.

The release does not require every existing Workbench or Minutary screen to be migrated. It requires representative real slices and an architecture that does not force the remaining screens outside Weave.

### Coconut reference

The coconut reference is a deliberately harmless fictional product that proves the contracts without depending on Encero's own product vocabulary:

- **Coconut Fieldbook**, a native local-first experience for private harvest records, offline durability, optional assistant proposals, and selective disclosure;
- **Coconut Exchange Desk**, an interactive browser experience for candidate review, evidence, listing admission, lot reservation, conflicts, and receipts;
- **Coconut Bulletin**, a static publication surface for versioned guidance, effective time, provenance, and supersession.

Together they show that one woven product can contain local authority, accumulating evidence, exclusive central decisions, publication authority, untrusted assistance, selective disclosure, asynchronous handoff, and multiple target profiles without transferring their meanings to Pallay.

## The fifteen design test-drive scenarios

The scenarios validated the architectural direction; they are not yet a complete executable suite and are not fifteen Pallay-owned product templates. Pallay v0.1 must promote their recurring experience pressures into an executable conformance corpus.

| # | Scenario | Architectural pressure |
| --- | --- | --- |
| 1 | Private local research notebook | local durability, privacy, query, optional assistance |
| 2 | Live collaborative incident board | subscription, optimistic projection, exclusive assignment, conflict |
| 3 | Consequential grant application | durable drafts, principal continuity, shared identity, retry and unknown recovery |
| 4 | Hees-governed AI-assisted Package editor | untrusted proposal, validation, admission, findings, receipts |
| 5 | Live operational dashboard | exact observations, freshness, partial data, actions on observations |
| 6 | Editorial publication | exact review inputs, scheduling, publication, supersession |
| 7 | Appointment booking | scarce capacity, leases, changed terms, uncertain confirmation |
| 8 | Sensitive case review | scoped disclosure, delegation, expiry, audit |
| 9 | Offline field inspection | accumulating evidence, synchronization, correction, reassessment |
| 10 | Interactive computational notebook | dependencies, streaming, cancellation, derivation, stale results |
| 11 | Shared support inbox | assignment, presence, remote change, notification |
| 12 | Marketplace checkout | external authority, duplicate prevention, uncertain handoff, reconciliation |
| 13 | Local-first Coconut Exchange | mixed authority, selective disclosure, offline and exclusive transitions |
| 14 | Governed field-evidence review | captured identity, derivation, relational evidence, correction |
| 15 | Governed analytical notebook publication | full surface construction, computation, candidate review, publication, source correction |

No single scenario establishes a universal domain workflow. A concept belongs in Pallay only when it recurs across materially different domains and changes what an author, validator, target, or inspector must do.

## Documentation as a flagship profile

Website and documentation publication remain strategically important. Pallay should be able to provide the experience quality associated with mature documentation systems:

- Markdown compatibility;
- rich navigation and search;
- code presentation and highlighting;
- generated reference content;
- rich blocks and diagrams;
- versioned publication;
- accessible themes and responsive behavior;
- strict links, diagnostics, and provenance.

Pallay may borrow implementation lessons from mdBook, MkDocs, MkDocs Material, and similar systems. A narrow Markdown parser or highlighter can be a substrate. None of those tools owns Pallay's document, surface, consequence, binding, or publication semantics.

The Incan and IncQL documentation sites remain useful real migration lanes and regression oracles. They are not the boundary of the product.

## Authoring and vocabulary

The semantic contract must be understandable in ordinary typed Incan before custom vocabulary compresses it. Vocabulary is valuable when it:

- removes repeated ceremony whose semantics are already stable;
- preserves types and diagnostics rather than hiding them;
- lowers to the same public contracts available without special syntax;
- improves reading and authoring across several surface classes;
- remains inspectable after lowering.

Pallay must not design vocabulary by imitating the surface syntax of Django templates, Rails helpers, JSX, QML, SwiftUI, or another library without first deciding the semantic pattern being expressed.

The current open question is not whether Pallay wants a vocabulary. It is which repeated parts of Surface, Consequence, and Binding have earned one, and what Incan support is required to author it natively.

## Diagnostics and inspection are product features

Weave should make the authored contract inspectable before and after lowering. An author should be able to answer:

- which surface binds to which consequence;
- what state belongs to the experience and what has external identity;
- which exact artifact revision was observed or decided upon;
- which authority owns a transition;
- which operation and attempts explain an outcome;
- which relationship makes something evidence, a candidate, a derivation, or a correction;
- what a target implements, delegates, omits, or degrades;
- which accessibility, privacy, retention, freshness, and recovery claims are preserved;
- why a validation or lowering diagnostic exists.

Diagnostics should identify semantic consequences, not merely renderer failures. “Target lacks secure storage for durable principal-private state” is useful. “Component unsupported” is insufficient when the missing behavior changes privacy or recovery guarantees.

## Progressive semantic weight

Pallay asks for only the semantic weight needed to substantiate the experience:

```text
static callout
  Surface

local accordion
  Surface + frame/session ExperienceState

principal-private draft
  Surface + durable ExperienceState + recovery

reproducible analytical publication
  exact Artifacts + Derivation + review Decision + publication identity

authoritative action
  Authority + stable Operation + observable Outcome + recovery
```

This is the usability standard for future vocabulary and API design. Consequence must not disappear, but neither should ordinary interface construction become ceremonial.

## Non-goals

Pallay is not:

- a replacement for application/domain modeling;
- a database, query engine, scheduler, identity provider, model runtime, payment system, or synchronization protocol;
- a universal workflow ontology;
- a renderer-specific component API presented as a target-neutral contract;
- a mandatory audit warehouse or clickstream collector;
- a system that infers authority from placement, UI labels, network success, or runtime events;
- a promise that every target can realize every experience without diagnostics or adaptation;
- an excuse to shift product semantics from Incan into an authored Rust companion layer.

## Roadmap consequence

Version 0.1 establishes the complete Weave through-line across the conformance corpus and the three initial target profiles. Later releases should primarily add:

- additional native, mobile, embedded, assistant, editorial, and document targets;
- deeper target parity and richer component libraries;
- more semantic-port and domain adapter ecosystems;
- performance, incremental lowering, caching, and packaging improvements;
- stronger inspection, diagnostics, design tooling, and authoring vocabulary;
- compatibility profiles and migration tooling.

Later versions may refine the semantic model when implementation evidence demands it. They should not be planned as a sequence in which major parts of Surface, Consequence, or Binding are absent from 0.1.

## Decision standard

Future Pallay decisions should be tested against five questions:

1. Does this help an author construct a materially better experience?
2. Does it preserve a consequence the experience genuinely claims?
3. Is the semantic owner correct, or has Pallay absorbed domain or target responsibility?
4. Can a target validate and lower the contract without guessing or silently erasing meaning?
5. Has the pattern recurred across enough different scenarios to belong in Pallay rather than in a domain profile?

If a proposal only adds component breadth, it belongs in Surface or a component library. If it only names a domain workflow, it belongs in the application or a profile. If it changes what must survive target lowering, it belongs in Weave's semantic contract. If it supplies a mechanism, it belongs in a target, runtime, standard library, or adjacent system behind an explicit boundary.

That is Pallay's center of gravity: what the author constructs should survive what the product ships.
