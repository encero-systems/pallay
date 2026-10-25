# Executable Weave foundation

The first executable authoring path connects the existing semantic v2 contract to actual output:

```text
ordinary Incan consumer package
  -> reusable SurfaceNode component functions
  -> typed expression, state, transition and property bindings
  -> ExperienceContractV2 projection flows
  -> identity/type/ownership/target validation
  -> HTML + CSS + browser plan + generic module runtime
  -> Incan reference trace and development publication receipt
```

`src/weave/contracts.incn` owns executable authoring records. `src/weave/compiler.incn` validates their relationship to semantic v2 and implements atomic state reduction. `src/targets/web.incn` owns HTML preservation and plan serialization. `src/targets/browser_runtime.incn` contains the generic browser mechanism. `src/targets/publication.incn` owns declared-input/output hashing and development receipts. Existing `src/core`/`src/lab` comparators remain intact.

Semantic model v2 remains the source of truth for effect kind, state ownership and target placement. Executable records add values and implementations; they must agree with that contract. The convenience `experience` constructor derives only local session projection semantics. Native/durable/authority requirements are rejected when no executable adapter can preserve them.

The browser plan is target data, not an alternate authoring language. Application-specific JavaScript is not accepted by the public authoring API. The backend may change or move behind Omerus without moving authored experience meaning into that runtime. Its module is emitted from Incan and does not contain per-consumer behavior.

The two independent path-dependency packages prove that public reexports, default constructors and source ownership survive the actual package boundary. They also expose compiler pressure that in-package tests did not reveal. Development receipts record exact declared source bytes and compiler executable identity; they do not claim signed release provenance or complete transitive toolchain attestation.

This foundation does not revise the accepted v0.1 release-shape ADR. Omerus/native, domain effect adapters, artifact observation bindings, fuller accessibility/layout/asset support, the complete website and the 15-scenario target conformance corpus remain required release work.

## Rich existing-product composition

The actual Koheesio application uses a separate, explicit [document/server-projection profile](document-products.md). It composes existing Incan-rendered markup into a structured tree and declares server views, interaction bindings and component mechanisms in Incan. Existing engine adapters retain authority. This profile does not turn HTTP requests into governed semantic v2 decisions or satisfy the remaining v0.1 release obligations.
