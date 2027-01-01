# Executable foundation status

See the [current dev.17 build](dev17.md) for reproducible checks. The foundation results below describe the earlier 0.5.1 milestone.

## Delivered behavior

- Reusable ordinary-Incan authoring facade for recursive surfaces, typed scalar state/expressions, atomic transitions and presentation/event bindings.
- Validation against existing semantic v2 ownership and flow contracts, plus target checks and safe HTML lowering.
- Static HTML/CSS/plan output and an interactive browser plan with one generic DOM/event runtime. No consumer JavaScript and no authored Rust.
- Incan reference reduction and emitted browser parity probes, including invalid payload rejection and preserved input state.
- Incan-native development publication receipts with declared input hashes, exact output hashes, compiler identity and publication identity.
- Independent course and Koheesio packages importing the public facade. Koheesio exercises 90 fixture runs, task selection/deselection, task-specific history table, metadata, graph/list/code perspectives, collapse, dock expansion and fixture logs. Course exercises content, code, progression, disabled controls and disclosure.
- Existing 69 contract tests preserved; 20 new executable tests bring the Incan package suite to 89 passing tests. Additional executable tests cover scalar/semantic validation, simultaneous assignment, rollback, overflow, invalid references and safe projection. Browser tests cover emitted parity, receipt hashes, DOM activation/disposal and 90-run selection.

## Validation evidence

Use the current build/test commands in the root README. The [verification receipt](verification.md) records the completed checks and screenshot. Real browser verification covered switching runs while keeping task selection, opening fixture logs, selecting a task with Enter, deselecting it, switching to the task execution table, collapsing the graph, expanding the dock and clearing selection. No console errors appeared. The course is checked separately for progression and disclosure. These checks prove the representative consumers, not accessibility certification or full product acceptance.

## Deliberate release limits

This is a usable development package foundation, not Pallay 0.1 release completion. The existing roadmap remains authoritative:

- Omerus/native runtime and native target conformance are unimplemented. The current Omerus remote contains only its license; no implementation was available to integrate at inspection time.
- Observation, candidate, decision, authority, async progress, unknown-outcome reconciliation and durable state have semantic laboratory coverage but no executable target adapters in this foundation.
- The complete first-party website, Workbench, Minutary, Coconut references and 15-scenario runtime corpus remain release gates.
- Publication routing/search/versioning, asset pipelines, richer code highlighting, structured appearance/layout, complete accessibility relationships, adaptive motion and release activation still need implementation.
- The Koheesio graph is representative grouped composition, not the existing production graph layout/search port. Pan, zoom, filter relayout, hover inspection, precise dependency edges, splitters and product migration remain with that workstream. History uses 90 real DOM columns and is not virtualized. Each matrix gesture currently specializes a semantic transition; structured payloads and indexed lowering should reduce plan growth before larger-scale adoption.
- CSS is authored as an Incan string. The browser runtime mechanism is JavaScript emitted from Incan. “Incan-authored” refers to the supported application-authoring layer; it does not mean browsers execute Incan source or that a native backend exists.
- Receipts are development evidence, not signed attestations, complete transitive toolchain manifests or crash-atomic release publication.

## Compiler pressure

See [compiler compatibility](compiler-compatibility.md). Installed 0.5.1 exposed string-literal reassignment emission, composite model defaults across package boundaries and direct sorting of dictionary key iterators. Workarounds remain Incan source. The public `activate` helper avoids composite default metadata at the consumer boundary; publication serialization materializes keys before sorting. Explicit numeric intermediates avoid a string-conversion context leaking into arithmetic. No generated Rust is patched.

## Next implementation lanes

1. Execute domain observation and decision ports against real versioned artifacts, preserving async outcomes and recovery. Migrate Koheesio's actual graph component and engine observations through those bindings.
2. Establish Omerus's Incan-authored host mechanics and a native backend, then run the same state and binding conformance evidence there.
3. Build the complete Pallay publication profile and first-party website with release-quality receipts.
4. Drive all 15 scenarios through target implementations and fulfill the remaining v0.1 acceptance contract before changing release claims.
