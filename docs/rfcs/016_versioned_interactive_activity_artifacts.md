# Pallay RFC 016: Versioned Interactive Activity Artifacts

- **Status:** Draft
- **Created:** 2026-08-13
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, Pallay RFC 003, Pallay RFC 014, Pallay RFC 015
- **Issue:** https://github.com/encero-systems/pallay/issues/2
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan v0.5 direction
- **Shipped in:** -

## Summary

This RFC defines a versioned interactive activity artifact: a publishable Pallay artifact that declares one learner-facing interaction's purpose, required inputs, local state machine, transitions, completion and observation signals, accessibility behavior, asset slots, and usable static fallback. A governed learning Package may bind one exact published activity artifact at a Package, Module, or Lesson location, but binding it must not grant the Package, the activity, or a renderer authority to review source material, promote curriculum, alter durable learner state, or admit runtime behavior.

## Core model

```text
Pallay-authored activity implementation
  -> versioned activity artifact
  -> exact activity revision
  -> Workbench binding to Package / Module / Lesson
  -> reviewed Package candidate
  -> Hees.ai package admission
  -> learner projection
  -> declared local events and observations
  -> candidate improvement work
```

The authority boundary is:

```text
Pallay owns interaction and presentation behavior.
Encero AI Workbench owns artifact selection and binding.
Hees.ai owns Package admission and declared runtime authority.
Learner observations may propose improvement work; they do not edit an activity or Package.
```

## Motivation

A guided activity is more than formatted lesson text and less than an autonomous curriculum engine. It might ask a learner to choose one manageable next step, explore a visual model, make a prediction before a reveal, practice a sequence, or work through a deterministic simulation. If the activity exists only as an ad hoc Workbench form, prompt, or renderer callback, authors cannot inspect which version is being used, what inputs it needs, what state transitions it permits, whether an accessibility fallback exists, or how its observations should be interpreted.

The same activity may be useful in several Packages. Reuse must not mean that a later visual edit silently changes an active learning experience, that an activity gains the ability to reinterpret source material, or that a completion click is mistaken for proof of learning. A reusable artifact needs its own exact identity and an explicit binding boundary.

Some activities use deterministic calculation or simulation. A visual projection can make a scientific or practical concept easier to explore, but a compelling animation does not make its computation verified. The artifact must be able to name a calculation and an optional verification profile while keeping implementation, promotion, and assurance distinct.

## Goals

- Define one inspectable activity artifact with a stable logical identity and immutable published revisions.
- Make an activity's learner purpose, required slots, local states, events, transitions, completion signals, accessibility behavior, and fallback visible before binding.
- Let an authoring system bind an exact activity revision at Package, Module, or Lesson scope without being able to modify the artifact implementation through that binding.
- Preserve local interaction state without making local state a durable learner record or a source of runtime authority.
- Require a usable fallback for activity behavior that depends on a projection capability such as scripting, touch, audio, animation, or a visual layout.
- Separate activity observations from evidence, learner competence, Package promotion, and source-trust decisions.
- Allow a deterministic computation or simulation to declare its identity and verification profile without claiming that the activity is verified merely because it renders.
- Define failure cases for missing bindings, unsupported inputs, invalid transitions, unavailable required capabilities, and revision mismatch.

## Non-goals

- A generic activity marketplace, full visual editor, component library, or asset-production system.
- Source ingestion, source rights review, Memory Atom authoring, or Package promotion.
- Hees.ai Package admission, policy evaluation, retrieval, runtime memory selection, or receipt generation.
- A universal learner profile, durable learner-state store, grading system, or competence model.
- Runtime authorization, network transport, hosting, model invocation, or provider selection.
- A blanket `VerifiedInteractive` material type or an assertion that an activity is factually correct because it has a deterministic implementation.
- A renderer-specific source format, JavaScript API, browser-only behavior, or requirement that an activity run only in a web projection.

## Guide-level explanation

### An activity is a reusable teaching interaction

An activity artifact is the thing a learner experiences, not the source material that made the activity possible. It can describe a small reflective exercise, a branching practice interaction, a guided decision, a prediction-and-reveal sequence, or a simulation. It says what the interaction needs and what it may do locally. It does not decide whether the subject matter is approved, whether a Package is released, or whether the learner has learned the topic.

An authoring system may offer an activity catalog. Choosing an activity creates a candidate binding, for example: use revision `1.2` of a wind-down planning activity in the third Lesson of a particular Package. The authoring system can bind approved content and assets to the artifact's declared slots, configure a permitted presentation variant, and inspect the result. It cannot silently edit the artifact's implementation or substitute a later revision for the exact revision the author reviewed.

### Local state is not durable learning state

An activity may have local state such as `introduction`, `choose_starting_point`, `reflect`, `complete`, or `exit`. The learner moves between those states only through declared events and transitions. That state exists to make the interaction understandable and renderable. It does not by itself create a learner profile, change a Package, write a progress record, or prove completion beyond the activity's declared local signal.

If a Package later permits session progress or durable progress, that permission belongs to the governed Package and Hees.ai runtime contract. Pallay may emit a declared transition or completion event for the enclosing delivery surface to submit, but it must not persist or authorize that state itself.

### Fallback is part of the activity, not an error screen

An activity that needs a visual simulation, audio, drag interaction, or scripting must include a fallback that still supports the activity's stated learner goal. A static fallback may use explanatory text, accessible choices, a transcript, a worksheet, or an alternative interaction path. It may be less rich than the preferred projection, but it must not merely state that the activity is unavailable when the learning goal can still be presented responsibly.

The authoring system and renderer should make the selected fallback inspectable before release. If no declared projection or fallback can satisfy a required accessibility or capability condition, the binding is invalid rather than silently degraded.

### A deterministic calculation is a declared dependency

An activity may declare that a state transition, displayed value, or reveal depends on a named deterministic computation. The declaration names the computation contract, input and output slots, expected invariants, and an optional verification profile. It does not claim that a result has been independently verified, that a calculation is applicable to every learner, or that a renderer implementation is equivalent to the reference computation.

A later assurance surface may run the declared verification profile and record a result against one exact activity revision. That result is separate from the artifact and expires when a material artifact, input contract, computation, or verification profile changes.

## Reference-level explanation

### 1. Activity identity and revision

Every publishable activity artifact must declare an `activity_id`, an `activity_contract` version, an `activity_revision`, and an exact immutable artifact identity. The logical `activity_id` identifies a continuing activity concept. The exact revision identity identifies the complete published artifact that a consuming Package may bind.

Any change that can alter learner-visible purpose, required input, local state, permitted transition, completion signal, observation declaration, asset slot, accessibility behavior, fallback, computation contract, verification profile, or projection behavior must create a new exact artifact revision and identity. A renderer, authoring system, or Package must not resolve `activity_id` to a mutable latest revision when an active or candidate binding requires an exact revision.

The canonical identity representation and serialization must be defined by a shared structural-identity contract. A source filename, mutable label, route, renderer build identifier, or storage location must not stand in for the activity artifact identity.

### 2. Required artifact declarations

Every activity artifact must declare the following inspectable components:

- a bounded learner-facing purpose that states the intended interaction outcome without claiming competence;
- one or more declared input slots, including stable slot identifier, semantic input kind, required or optional status, and bounded presentation guidance;
- one or more local states, including one unique entry state and zero or more terminal states;
- a closed event catalog and state transitions that name their source state, event, target state, and any declared output slots or observation signals;
- completion semantics that distinguish activity completion, learner abandonment, and no conclusion;
- an accessibility contract, including the required interaction modalities, text alternatives, and a usable fallback path;
- zero or more declared asset slots, each with a stable slot identifier, accepted asset role, and required or optional status; and
- zero or one deterministic computation declaration and zero or one verification-profile reference.

The artifact may also declare bounded presentation hints. Presentation hints must not change the meaning of input slots, state transitions, completion signals, accessibility obligations, or computation outputs.

### 3. Input and asset slots

An input slot identifies a value that must be supplied at binding time or by a declared local learner interaction. Slot declarations must distinguish at least approved instructional support, learner-provided local input, presentation configuration, and deterministic-computation input. A slot must state whether it is required, the permitted value shape, and whether its value may be exposed to the learner, an observation, a computation, or a fallback.

An activity must not accept an untyped arbitrary context object, a raw source locator, a caller-provided authority flag, or a hidden renderer callback as a slot value. A bound activity may receive only the values declared by its slots. A binding that omits a required slot, supplies an unknown slot, supplies an incompatible value, or binds a value whose declared visibility conflicts with the activity contract must fail before projection.

An asset slot describes a presentation dependency rather than factual support. It must not be used as a substitute for reviewed knowledge or a source-authority record. A consuming Package may bind an exact asset revision only through a separate approved asset-binding contract. The activity artifact must remain reusable when a particular Package supplies a different compatible asset revision.

### 4. Local state and transitions

An activity's local state machine must be finite, named, and inspectable. Exactly one state must be the entry state. Every transition must name an existing source state, an existing event, and an existing target state. An event may be emitted only from states that declare a transition for that event. Terminal states must not have ordinary outgoing learner transitions.

The artifact must distinguish at least the following classes of event:

- learner interaction events, such as a declared choice or bounded submitted input;
- projection availability events, such as a capability becoming unavailable and requiring fallback;
- activity lifecycle events, such as start, completion, abandonment, and reset; and
- explicit integration events emitted to an enclosing delivery surface.

An activity transition may change only declared local state and declared local outputs. It must not write Package state, durable learner memory, source review state, a Workbench candidate, or a Hees.ai admission result. An integration event is an untrusted declared occurrence until the enclosing runtime validates it against its own Package and delivery contract.

### 5. Completion and observations

An activity must state whether each terminal state represents `completed`, `abandoned`, `redirected_to_fallback`, or `no_conclusion`. These are interaction outcomes, not a score, assessment, or evidence that the learner understood the lesson. A consuming Package or delivery surface may interpret a declared event only where its own contract permits it.

An activity may emit bounded observations such as a selected pathway, fallback use, an unresolved input, or an exit state. Observation declarations must identify their assurance as a local interaction claim unless a stronger, separately declared evidence contract applies. An activity must not emit hidden behavioral telemetry, create a durable learner record by default, or call a completion event a competence result.

### 6. Accessibility and static fallback

The accessibility contract must name the modalities required by the preferred projection and the supported alternatives. For every mandatory learner goal, the artifact must define at least one compatible path that does not depend on an unavailable required capability. The fallback must preserve the declared purpose and must expose any necessary input, choice, or explanation in an accessible form.

If an activity uses visual, audio, motion, drag, timing, or browser-specific behavior, its fallback must define appropriate alternatives such as text, keyboard operation, non-timed interaction, transcript, static sequence, or an accessible equivalent exercise. A fallback may disclose that it is an alternative projection, but it must not conceal a material difference in what the learner can do.

### 7. Computation and verification profiles

An optional computation declaration must identify an exact computation contract, its permitted input slots, output slots, expected deterministic properties, and any reference-output requirements. The activity artifact must not embed executable source code, host-specific binary references, or a claim that every renderer executes the computation correctly.

An optional verification-profile reference may identify a separately versioned profile that defines checks, fixtures, tolerances where appropriate, and the conditions under which an assurance result is `not_run`, `passed`, `failed`, or `inconclusive`. The activity artifact itself remains a normal activity artifact in every state. A passed verification result applies only to the exact activity revision, computation contract, profile revision, input fixture set, and execution environment it records.

### 8. Binding contract

A Package authoring system must bind an activity through an explicit activity-binding record. The binding record must identify the Package candidate revision, one Package, Module, or Lesson location, the exact activity artifact identity and revision, each bound input slot, each bound asset slot, the chosen declared projection or fallback, and any permitted presentation configuration.

The binding record must be independently versioned. Changing a binding, its location, a slot value, an asset revision, a chosen fallback, or a presentation configuration creates a new candidate binding revision. It must not mutate the activity artifact or inherit an approval, test, or release conclusion from a different activity or binding revision.

Workbench may create, edit, review, compare, and promote bindings inside its candidate lifecycle. Pallay must not decide which Package location is approved. Hees.ai must not execute the activity implementation merely because an activity is bound; it validates only the generic Package-declared authority that falls within its public runtime contract.

### 9. Required diagnostics

An implementation must expose stable diagnostics for at least the following conditions:

- an activity identity, revision, or contract is unknown or unsupported;
- an activity has no entry state, duplicate state, duplicate event, duplicate slot, unreachable required terminal state, or invalid transition;
- a binding names an unknown activity revision, Package location, input slot, asset slot, projection, fallback, or presentation configuration;
- a required input or asset binding is missing or incompatible;
- the selected projection lacks a required capability and no declared fallback is compatible;
- a computation or verification profile reference is unknown, incompatible, or supplied with undeclared input; and
- a dependent artifact revision has changed and the binding or assurance result is no longer current.

Diagnostics must distinguish an invalid activity artifact from an invalid binding, an unavailable projection, and an assurance result. A renderer must not convert any of those diagnostics into an automatic curriculum change, source decision, Package promotion, or Hees.ai authority result.

## Compatibility and migration

Existing pages, content cards, static outputs, and generic interaction/action declarations remain valid without becoming activity artifacts. A project may adopt an activity artifact only by publishing one explicit activity revision and creating one explicit binding. A generic action declaration from Pallay RFC 003 is not automatically a learning activity, although an activity may use one as a declared integration event.

An earlier Package or learning surface may continue to render its pinned activity revision while a newer revision is designed, tested, or reviewed. Migration must create a candidate Package or delivery revision. A mutable activity alias, silent renderer substitution, or storage-level replacement must not change an active experience.

## Diagnostics and validation

Before an activity is made available for binding, Pallay must validate its closed artifact shape, identity, local state graph, slot declarations, accessibility fallback, optional computation declaration, and optional verification-profile reference. Before a binding is rendered or released, the authoring system must validate exact revision identity, slot completeness, asset compatibility, projection capability, fallback availability, and Package location.

Tests for a future implementation must include a valid reusable activity; a missing required binding; an unknown input slot; an invalid local transition; an inaccessible preferred projection with a valid fallback; an inaccessible preferred projection with no fallback; a changed exact activity revision; an unrun verification profile; a failed verification profile; and a local completion event that does not create durable learner state or Package authority.

## Open questions

- Which shared canonical structural-identity contract should define the exact activity artifact and binding identities before this RFC advances from Draft?
- Which portable input-slot type vocabulary is sufficient for the first activity artifacts without becoming a generic form schema?
- Which minimum accessibility conformance profile should determine when a static fallback is usable rather than merely present?
- How should a future activity artifact declare a deterministic computation in a way that remains implementation-neutral while allowing an independent reference checker?
- Which lifecycle states distinguish a published activity revision, a candidate binding, and a released binding without duplicating Workbench promotion semantics?

## Decision

Pallay should treat interactive learning activities as versioned, inspectable, reusable surface artifacts with explicit bindings, local state, accessible fallbacks, and optional separately-assured computations. Activity artifacts must remain presentation and interaction contracts; they must not become a second source-review, Package-promotion, or Hees.ai authority system.
