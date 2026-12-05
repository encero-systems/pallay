# Agent-authored experiences: Mastering PySpark dependency audit

Status: proposed downstream acceptance workstream, not a normative RFC or a completed migration.
Reference: [Mastering PySpark](https://github.com/dannyscodecorner/mastering-pyspark/tree/0f85b6d278f69bd1598de8a8daa873874bde5bd8), Pallay integration baseline ac1295d7066e207d8f8ae03d0900b289855e7724. Target: pinned Incan 0.6 development toolchain, exact version to be established by the first spike.

## North star

Author experiences, not their target implementation. A specialist agent should produce sophisticated experiences using Incan/Pallay and strong reusable blueprints; CSS remains available for deliberate appearance customization. Ordinary experience authoring must not require consumer JavaScript or a bespoke runtime. Pallay owns authored Surface, Consequence, Binding and lowering policy; Omerus/targets supply mechanics; domains own computation, meaning and authority. Do not silently flatten unsupported semantics or introduce new authored Rust without a tracked Incan limitation.

## Observed baseline

Tree inventory: slides/src contains 1,278,339 bytes of Incan, including 206 chapter files (module indexes and reference chapters included). slides/web top-level contains eight first-party JS files (42,376 bytes) and twelve CSS files (234,553 bytes). Excludes vendor scripts, assets, generated documents and separate labs. Source size is not a measure of effort or runtime cost. All top-level JS/CSS files were inventoried and their responsibilities examined; CSS was scanned for selectors, keyframes and media rules, not line-by-line classified. Ten representative slide sources inspected; no builds or visual parity tests run.

The course owns its own experimental surface model (surface.incn), components (components.incn), HTML target (html_target.incn), document assembly (documents.incn), and helpers (helper.incn). These are behavioral references, not Pallay APIs. Current Pallay public facade already exposes recursive surfaces, scalar expressions/state, atomic transitions, events, presentation bindings, activity observations, static/browser lowering and publication evidence. Its course consumer proves bounded progression/disclosure; diagram-lab is experimental; document/graph/search mechanisms exist separately. General timeline/choreography, rich layout, deck profile and complete adaptive target support remain unverified. Course example documentation names 0.5.1 as verified; diagram lab documents a prepared 0.6 development compiler and workaround. Do not assume latest dev compatibility.

## JavaScript inventory

| File | Bytes | Observed responsibility |
| --- | ---: | --- |
| app.js | 5567 | deck navigation, keyboard, notes, overview, fullscreen, focus, history transitions |
| core-reference-app.js | 5076 | similar reference-deck runtime |
| core-lesson.js | 1336 | bounded step progression, reset, cues and controls |
| diagram-motion.js | 9142 | reveal, play/pause/replay, step selection, static and reduced-motion behavior |
| join-boats.js | 9381 | conditional movement, staggered records, result counters, cancellation |
| placement-motion.js | 3625 | task/report choreography, delayed events and state changes |
| streaming-input.js | 7680 | shared clock, continuous/discrete arrivals, seek, playback lifecycle |
| stage-zoom.js | 569 | temporary transition-triggered docking state (not general viewport control) |

## CSS inventory

| File | Bytes | Principal responsibility |
| --- | ---: | --- |
| styles.css | 123800 | global deck, layouts, components, state and motion |
| streaming-story.css | 31130 | streaming visualizations and synchronized motion |
| join-mechanics.css | 15418 | strategies and state-dependent reveals |
| aggregation-story.css | 12051 | aggregation sequences |
| shuffle-story.css | 11997 | distribution and transfer |
| shuffle-cost-alternative.css | 11077 | worker choreography |
| hands-on-story.css | 6241 | exercise layouts |
| actions-story.css | 5770 | progressive code/result explanations |
| join-closing.css | 5410 | multiplicity walkthrough |
| immutability-story.css | 5174 | definitions and progressive explanation |
| streaming-foundations.css | 5169 | state, event time and query lifecycle |
| chapter-recaps.css | 1316 | recap components |

Eight files contain keyframes; nine have data-* selectors (not all selectors encode behavior). CSS must not become an implicit semantic state machine. Appearance, design tokens and intentional visual customization may remain CSS; state, motion intent, accessibility, projection and behavior must be explicit in authored contracts.

## Proposed capability families

| ID | Family | Scope |
| --- | --- | --- |
| P01 | Experience navigation | ordered content, identity, position, projection; deck conventions belong to presentation profile |
| P02 | Layout and appearance | flow/grid/stack, dimensions, typography roles, tokens, responsive alternatives |
| P03 | Progressive narrative | authored steps/cues, state projection, accessible controls |
| P04 | Semantic visual composition | objects, groups, lanes, connectors, labels, focus/geometry; preserve semantic relationships |
| P05 | Temporal composition | sequence/parallel/stagger, conditional and continuous motion, event timing, pause/seek/replay/cancel, static alternatives |
| P06 | Data-bound experiences | stable collection identities, synchronized table/scene/counters from shared domain state; no domain computation authority in Pallay |
| P07 | Technical content | code, annotations, comparisons, output, exercise composition |
| P08 | Inspection and quality | machine-readable diagnostics, state/target inspection, screenshots, overflow, assets, bindings, keyboard and motion alternatives |

These are research/acceptance categories, not new normative syntax. Reconcile with existing architecture/RFCs and implementation; extend upstream only where evidence shows a gap.

## Acceptance fixtures

Paths relative to slides/src/chapters/ in the pinned course revision. Source lengths below are observed approximate text lengths, not a target.

| Fixture | Source | Pressure |
| --- | --- | --- |
| Cover | chapter_01/cover.incn | assets, typography, visual composition |
| Recap | chapter_04/recap.incn | semantic teaching component |
| Join types | chapter_06/join_types.incn | code/comparison |
| Cleaning | chapter_08/pyspark_cleaning.incn | exercise instructions/results/hints |
| History | chapter_02/history.incn | timeline and scene transitions |
| Join rows | references/joins/join_rows.incn | progressive narrative, synchronized tables |
| Skew | chapter_06/join_skew.incn | conditional progression and animation |
| Placement | chapter_05/execution_placement.incn | event-driven choreography |
| Stages | chapter_05/execution_stages.incn | complex visual composition (~48 KB source) |
| Streaming | chapter_07/streaming_unbounded.incn | continuous/discrete motion and shared clock |

Additional join-boats runtime fixture: locate exact consumer(s) using source references before migration. Preserve original course and assets; create independent consumers, do not overwrite published content.

For each fixture record source identity, exact dependency/compiler identities, authored artifact, build/diagnostic evidence, reference and migrated screenshots, interaction traces where applicable, keyboard and static/reduced-motion behavior, source complexity and limitations. No custom consumer JS or bespoke runtime for supported primitives; no new course CSS for standard blueprint components. Custom visual styling allowed when declared. Preserve semantics and explanatory quality, not pixel-perfect parity at any cost. Do not count unimplemented behavior as parity. Do not set arbitrary source-size reduction quotas.

## Blueprint and specialist overlay architecture

Proposed blueprint composition: Pallay reusable components -> presentation profile -> technical masterclass domain blueprint -> DCC appearance overlay -> course content. DCC source of truth: pinned docs/STYLE-GUIDE.md. Paper #FAFAF8, charcoal #292D30, secondary #626A6D, Roboto Slab 800, Lato, muted section accents, charcoal code panels; no decorative neon/glow/gradients. Preserve static/reduced-motion completeness and instructor-paced motion.

Skill composition: foundation coding agent (Claude/Codex) -> Incan author -> Pallay author -> domain education -> blueprint -> project context. This is explicit composition, not assumed provider-native inheritance. Stable authoring judgment lives in skills; current version-specific APIs/capabilities derive from pinned docs, source and eventually tool discovery. Unsupported capabilities must be reported, not invented or bypassed with JS. Keep technical expertise upstream, educational expertise in learning-experiences. Evaluate baseline versus specialist with identical model, tasks, access and toolchain; capture correctness, visual quality, behavior, authoring cost and human interventions. Git course Claude trajectory remains pending and is not a prerequisite for baseline work.

## Sequencing

Pin 0.6-dev and prove existing consumers; extract navigation and blueprint conventions; mature layout and progressive narrative; mature diagram/temporal/data-bound composition; expose inspection and MCP tools; evaluate specialist against reference fixtures. Workstreams may overlap. RFC 156 is planned typed MCP servers, not a complete MCP implementation; use verified supported contracts only.

Scope: no implementation or release claims are made by this audit. No source course changes. No tests run. This document belongs in the downstream acceptance evidence lane; normative changes require separate architecture/RFC process.
