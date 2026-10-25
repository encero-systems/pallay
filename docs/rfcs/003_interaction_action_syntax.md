# Pallay RFC 003: Effects, Flows and Executable Projection Transitions

- **Status:** Draft
- **Created:** 2026-10-20
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, RFC 001, RFC 002, RFC 014, RFC 015, RFC 016
- **Issue:** -
- **RFC PR:** -
- **Parent issue:** -
- **Written against:** Incan 0.5.1; semantic model v2
- **Shipped in:** -

## Summary

An interaction has one primary effect; a gesture-level flow composes interactions. Projection mutates experience-owned state. Observation obtains domain-owned artifact revisions. Candidate production does not grant admission. A decision crosses an authority boundary and produces an outcome. Operations, delivery attempts and outcomes remain distinct identities.

This draft specifies executable local projection transitions while preserving the broader consequence model as a requirement for v0.1.

## Guide-level explanation

Selecting a task, changing a run perspective or collapsing a pane changes experience-owned state. Rerunning a workflow asks an engine to perform a domain action. Both may begin with a button, but their ownership and recovery contracts differ. A target must not implement the latter by merely changing a local field to “running.”

Authors express local assignments through `Transition` and `Mutation` in Incan. The target may lower the checked plan to a JavaScript reducer. An Incan reference reducer defines the portable behavior and supplies deterministic traces for target conformance.

## Reference-level explanation

### Local projection

- Each transition declares its payload scalar type, including the empty payload type.
- The current state must exactly satisfy the declared fields and types.
- Every right-hand side reads the same pre-transition state. Assignments are simultaneous, not sequential writes visible to subsequent assignments.
- Duplicate assignments to the same field are invalid.
- All assignments must evaluate successfully before commit. Unknown transitions, invalid payloads, invalid state and evaluation errors must preserve the entire previous state.
- Integers are limited to `-9007199254740991` through `9007199254740991` so browser and native reference evaluation remain exact. Arithmetic overflow rejects the transition.
- Conditional evaluation is lazy, although both branches must type-check.
- Target conformance must compare generated behavior against Incan results, including rejection and rollback. A generated output snapshot alone is insufficient.

### Broader effects and recovery

Observation, candidate and decision effects retain their existing semantic model v2 boundaries. A target implementation must preserve required capabilities, ports, artifact identity, authority placement, revision basis, provenance and temporal meaning. An unknown decision outcome must remain unknown until a permitted reconciliation observes its result. Retrying delivery must not manufacture a new semantic operation. Coordination requirements belong to the relevant decision transition, not to the whole application by default.

The initial executable projection runtime does not implement these broader effects. It must reject their use rather than silently substituting a local flag. Existing scenario tests are semantic oracles, not evidence that real persistence, transport or authority integration has shipped.

### Target placement

Pallay owns the transition meaning and lowering policy. A target supplies execution and input/render mechanisms. Omerus is the designated companion for reusable interactive runtime mechanics and native delivery. The bootstrap browser interpreter is replaceable mechanism beneath a versioned Pallay plan; it does not establish Omerus/native support.

## Compatibility and migration

Existing v1 and v2 scenario oracles remain intact. These rules do not confer learner progress authority on a course activity, scheduler authority on a Koheesio pane, or persistence authority on a native renderer.

## Diagnostics and validation

Pre-lowering diagnostics explain missing semantic flows, unsupported effects, type errors and target loss. Runtime rejection returns `applied=false`, an error and unchanged state. Initial presentation evaluation must also succeed before output is produced.

## Open questions

- Executable async effect adapters, cancellation, partial outcomes and reconciliation.
- Durable state recovery and operation/attempt binding.
- Broader cross-target conformance and Omerus integration.

## Decision

Acceptance would establish atomic projection semantics within the full effects/flows model, without declaring the unimplemented effect families delivered.
