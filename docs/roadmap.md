# Pallay Roadmap

Pallay's Roadmap starts from the end state: an Incan author constructs one woven experience and lowers it onto different targets without losing the guarantees the author expressed.

Version 0.1 establishes that end-to-end architectural through-line. Later versions expand target breadth, target parity, reusable surface libraries, adapters, tooling, and operational quality. They are not placeholders for major missing halves of Weave.

## V0.1: complete Weave, limited targets

### Release promise

Pallay v0.1 turns the experience pressures established by fifteen design test-drive scenarios into an executable conformance corpus through Surface, Consequence, and Binding, while using a deliberately limited set of target profiles.

“Build” means the author can:

1. construct the complete interface;
2. express the consequences the experience genuinely claims;
3. bind surface affordances to state, artifacts, observations, effects, operations, outcomes, authorities, and typed relationships as required;
4. declare target capabilities and semantic ports;
5. provide application/domain implementations behind those ports;
6. validate target support before lowering;
7. lower and run the experience;
8. inspect what was preserved, delegated, derived, observed, decided, omitted, or degraded.

Pallay does not need to ship every identity provider, database, query engine, scheduler, model runtime, payment service, or synchronization protocol used by the scenarios.

### Initial target profiles

#### Static web publication

The static profile covers Pallay's complete website: homepage, product story, documentation, whitepapers, RFCs, Roadmap, reference material, search, and versioned content. Appropriate interactive examples or a Weave inspector may activate the browser profile inside the same authored site. The Incan and IncQL documentation migrations follow as independent publication lanes.

It requires HTML/CSS and asset output, information architecture, navigation, search data, code presentation, rich blocks, generated content, versioned publication semantics, accessibility, responsive behavior, strict diagnostics, and provenance. Markdown is a compatibility surface. MkDocs Material is the feature and UX benchmark, not the runtime foundation.

#### Interactive browser application

The browser profile covers the mechanics and semantic depth required by a representative Encero AI Workbench slice.

It requires forms and editors, dense composition, live observations, candidates, validation and admission boundaries, async progress, partial and unknown outcomes, recovery, accessibility, responsive behavior, target capabilities, semantic ports, and inspection. HTML/CSS/MJS is the first lowering family; a JavaScript framework is not the Pallay authoring model.

#### Native desktop through Omerus

The native profile covers the mechanics and semantic depth required by a representative Minutary slice.

It requires native composition, keyboard and focus behavior, accessibility, local capture, durable principal-private state, collection/search/selection, artifact inspection, host capability denial and recovery, and optional assistance. The v0.1 Omerus integration must supply the interactive target mechanics. A substrate such as egui/eframe remains below the Pallay contract.

### V0.1 workstreams

#### 1. Canonical contracts

- Stabilize ordinary-Incan contracts for Surface, Consequence, and Binding.
- Separate ExperienceState, ArtifactRevision, Observation, Effect, Operation, DeliveryAttempt, Outcome, Authority, Capability, SemanticPort, and TargetBinding.
- Establish typed semantic relationships and preserve dedicated candidate behavior until equivalence is proven.
- Define transition-local concurrency and temporal contracts.
- Define traceability, privacy-preserving retention posture, and locally required governance.

#### 2. Surface construction

- Establish structure, content, component, collection, form, navigation, layout, accessibility, appearance, responsive, adaptive, and motion primitives.
- Represent loading, empty, partial, stale, degraded, conflict, unknown, denied, success, and recovery presentations.
- Make reusable composition work across all three target profiles.

#### 3. Binding, validation, and inspection

- Bind surface affordances and presentations to consequence contracts.
- Validate endpoint types, exact revisions, authorities, ports, capabilities, recovery, accessibility, privacy, and target compatibility.
- Inspect the woven experience before and after target lowering.
- Produce diagnostics that explain semantic loss rather than only renderer failure.

#### 4. Target contracts

- Define the common target-plan and conformance boundary.
- Implement static web lowering.
- Implement interactive browser lowering.
- Implement the minimum Omerus/native desktop target.
- Define explicit omission and degradation behavior.

#### 5. Real proof surfaces

- Build and publish Pallay's complete first-party website with Pallay, combining static and browser profiles where appropriate.
- Build a Workbench source-intake-to-admission browser slice.
- Build a Minutary local-capture-to-inspection native slice.
- Build Coconut Fieldbook, Exchange Desk, and Bulletin as the independent cross-target reference.

#### Website dogfood acceptance contract

“Created with Pallay. Powered by Incan.” is a verifiable release claim, not a decorative footer. The Pallay 0.1 website must provide:

- a canonical Incan/Pallay source entrypoint;
- the exact source revision and a declared manifest of content, data, assets, and other build inputs;
- the exact Pallay builder identity and Incan compiler identity;
- one documented clean-build command;
- no unrecorded mutation of generated output after lowering—changes return to authored sources, declared assets, or an explicit recorded transformation;
- a generated publication identity, output manifest, content hashes, and build receipt;
- a published provenance reference that allows the visible site claim to be checked against that receipt.

Bootstrap is explicit. A trusted preceding Pallay build may produce development and preview sites while 0.1 is under construction. The release website carrying the 0.1 claim must be rebuilt by the Pallay 0.1 release candidate, and its receipt must identify that candidate and the exact Incan compiler used. The release does not require Pallay 0.1 to have existed before its own release candidate; it requires an inspectable chain from the trusted bootstrap builder to the self-built release site.

#### 6. Authoring experience

- Keep ordinary typed Incan as the executable semantic source of truth.
- Identify repeated authoring ceremony across the proof surfaces.
- Design custom Pallay vocabulary only after the contracts are stable and native Incan vocabulary support is available.
- Ensure vocabulary lowers to inspectable public contracts rather than a second implementation model.

### V0.1 conformance corpus

The release must cover the architectural pressures represented by:

1. private local research notebook;
2. live collaborative incident board;
3. consequential grant application;
4. Hees-governed AI-assisted Package editor;
5. live operational dashboard;
6. editorial publication;
7. appointment booking;
8. sensitive case review;
9. offline field inspection;
10. interactive computational notebook;
11. shared support inbox;
12. marketplace checkout;
13. local-first Coconut Exchange;
14. governed field-evidence review;
15. governed analytical notebook publication.

Each scenario may use deterministic domain adapters for conformance. The release gate is that Pallay can construct, bind, validate, lower, run, and inspect the experience without hiding required semantics in target-specific escape hatches.

### V0.1 is complete when

- all fifteen scenario contracts pass their declared Weave conformance checks;
- the static, browser, and native target profiles publish their supported capabilities and limitations;
- unsupported semantic requirements fail with stable diagnostics;
- Workbench and Minutary have representative real Pallay-authored slices;
- the Coconut reference runs across all three profiles;
- Pallay's homepage, documentation, RFCs, whitepapers, search, versioned content, and appropriate interactive examples are authored and published through Pallay;
- the public site can truthfully identify itself as “Created with Pallay. Powered by Incan.”;
- the site build receipt proves its Incan/Pallay entrypoint, source and builder identities, declared inputs, reproducible command, output hashes, absence of unrecorded post-generation edits, and bootstrap chain;
- target inspection shows what was preserved, delegated, omitted, or degraded;
- no user-facing Pallay semantic model is owned by authored Rust, JavaScript, Python, a renderer substrate, or Omerus;
- any unavoidable Incan limitation has a minimal tracked issue and narrowly scoped removable workaround.

## Pallay Diagrams

The ambition is to make Pallay the first choice for diagrams as code, including for teams with existing Mermaid documents. Judge progress by whether a new author can produce a readable picture quickly, migrate a real document without losing meaning and choose Pallay again for the next diagram.

The Diagram Lab is the experimental home. Start with a short sketch and typed Incan feeding the same semantic engine. Prove a suggested layout, one durable author override, COMIC replay and an accessible standalone SVG. Then migrate a real Mermaid example, edit it again and compare the published result. Keep the existing browser adapter available while coverage grows.

Extend the same operations to visual editing, agent tools and independent consumers. Docs should demonstrate publication, Deck should demonstrate reframing and Studio should demonstrate reopening and reviewing edits. The [authoring test drives](implementation/diagram-authoring.md) and [evaluation plan](implementation/diagram-evaluation.md) describe the proposed experience and evidence. This initiative spans releases and leaves the v0.1 completion criteria above unchanged.

### Long-term direction for drawing and interactive storytelling

Use three independent tests to guide the [diagram milestones](implementation/diagram-evaluation.md). The first checks whether the experience teaches clearly. The second checks whether an agent can construct and maintain it. The third checks whether the composition and interaction hold together across devices. These tests guide work across releases. Keep the existing v0.1 target obligations and the first diagram walkthrough intact.

| Reference | Capability to protect | Evidence to collect |
| --- | --- | --- |
| [Mastering PySpark examples](implementation/diagram-motion.md#learn-from-mastering-pyspark) | Make a teaching moment reproducible across manual steps, continuous motion, reduced motion and print. | Follow an item, compare outcomes and seek backward. Verify the visible marks, values and accessible explanation agree in a standalone presentation. |
| [Agent drawing through code](implementation/agent-drawing.md) | Let authors and agents create an unfamiliar object from geometry and revise a selected part through the same operations. | Start with the payment flow, then fold a sheet of paper. Freeze the tools and invite an independent author to choose new subjects. Record any custom engineering. |
| [Immersive storytelling](implementation/diagram-motion.md#one-scene-across-chapters) | Coordinate typography, illustration, camera and interaction across a continuous narrative, with the pacing of the Lando Norris website as a design reference. | Follow one selected part across scenes. Pause, inspect and return on desktop and a real phone. Compare with a presenter-led version and record timing, memory and accessibility findings. |

**Build for reuse now.** Preserve authored identities, local geometry, units, relationships, source references and cue targets separately from the rendered scene. Keep a sketchy treatment, an axonometric view and SBGN notation independently selectable where compatible. A label edit should neither disturb a motion path nor regenerate an image. Give an author a complete line drawing even when optional image generation is unavailable.

**Expand on evidence.** Qualify the D1 edit and replay loop before extracting shared operations from additional drawing families. Exercise editing, independent consumption and agent invocation through D5–D7. Compare a projected assembly with a later [Omerus spatial experiment](implementation/diagram-motion.md#inspect-an-assembly-in-3d-through-omerus). Keep authored Incan and Pallay decisions independent of the host. A browser proof can inform future runtime work while native conformance and free 3D interaction require their own evidence.

## After v0.1

### Target expansion

- additional native desktop backends;
- iOS, Android, and other mobile profiles;
- PDF, print, and editorial profiles;
- assistant and conversational profiles;
- embedded and constrained-device profiles;
- server-rendered and streaming web variants.

### Target parity and depth

- deeper accessibility conformance;
- richer adaptive layout and input methods;
- animation and motion parity;
- offline and background execution depth;
- platform packaging, distribution, and update mechanics;
- performance and memory profiling for representative products.

### Ecosystem

- reusable component and pattern libraries;
- IncQL and IncQL-DB adapters;
- Hees.ai candidate, findings, admission, and receipt patterns;
- identity, storage, synchronization, scheduling, payment, and publication port adapters;
- design-token, asset, code-highlighting and search integrations, plus wider distribution of Pallay Diagrams.

### Authoring and tooling

- native Pallay vocabulary after Incan support and executable-contract evidence;
- visual inspection and design tooling;
- incremental compilation and lowering;
- target comparison and conformance receipts;
- migration tools for MkDocs Material-class documentation and existing browser/native products;
- stronger diagnostics, explanations, and guided repair.

## Deliberately not staged as later product identities

Landing sites, dashboards, authentication experiences, notebooks, CMS/editorial systems, offline products, AI-assisted workflows, and governed review are not successive Pallay feature eras. They are product shapes composed from Weave and validated in v0.1. Later releases may add specialized components and adapters for them, but not introduce their first semantic possibility.
