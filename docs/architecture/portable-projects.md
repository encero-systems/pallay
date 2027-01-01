# Portable projects and production tools

**Product direction for review.** This note describes the intended boundary for Pallay contributors. It does not change a license, promise a release or define a new public API. The [architecture decisions](README.md) and [RFCs](../rfcs/README.md) remain the design references.

## The independent author test

A presenter receives a finished deck. Another author can inspect the dependencies, change a duration, correct the explanation, rehearse a different outcome and produce a handout locally. An approved offline project needs its supported toolchain, source, dependencies and distributable assets. Creating it with an external service should introduce no requirement to contact that service to rebuild the approved result.

## Where a feature belongs

| Area | Pallay and the local editor | Optional production tools |
| --- | --- | --- |
| Drawing | Editable shapes, named parts, transforms, visual composition and rendering | Design a character, curate assets or propose a brand-specific revision |
| Diagrams | Typed relationships, measured labels, automatic layout, routing, pinning and collision checks | Infer a system from traces, compare explanations and suggest changes to an existing design |
| Motion | Resolve scores, sample frames, direct cameras, seek, replay and bind motion to geometry | Plan shots, coordinate voice performances and produce finished media |
| Presentations | Compose slides, run the presenter controls, inspect cues, print and reopen source | Plan the story, propose audience editions and coordinate reviews |
| Studio | Select, edit, scrub, undo and inspect changes locally | Coordinate production across people, assets and projects |

Keep the default automatic layout good enough for everyday use. Include the same supported APIs, diagnostics and examples for people and independent agents. A plug-in can propose a better route. Once accepted, its waypoints or constraints need an ordinary editable representation. A plug-in that disappears should cost the author the ability to ask it for another suggestion, while retaining the accepted work.

## Dependency direction

Production tools consume Pallay. Keep reusable authoring in Incan, with versioned COMIC data where interchange is needed. A score describes when a shot happens. A planner may propose its timing. During playback the score is authoritative. Reuse the same sample and render interfaces for debugging, interactive viewing and external production. Preserve the existing runtime and target boundaries.

A portable handoff includes source, stable identities, a locked dependency set, assets with applicable notices, and instructions to rebuild and inspect the output. A live connection and a static snapshot have different meanings. Identify snapshots and missing dependencies explicitly. Keep customer inputs, private review trails and speaker notes out of audience output unless expressly selected for that edition.

## When to move a capability into Pallay

Ask whether an independent author needs the capability to read, change, validate or reproduce an accepted project. If so, address that requirement in the open workflow. An experimental planner may stay external when its output is fully expressible in Pallay. If multiple consumers implement the same mechanism, consider extracting a shared implementation. Include an independent example, tests, diagnostics and migration guidance. Document unsupported cases.

The [diagram prototype](../../examples/diagram-lab/README.md) imports [shared typography](../../src/typography.incn) through Pallay. The [ferry example](../../examples/presentations/README.md) stages those same modules and the [pinned fonts](../../assets/fonts/sources.json) directly from Pallay. Both use the same advance tables. Neither depends on a commercial design product.

## Rehearsal for an independent edit

Start with [The 6:20 Ferry](../../presentations.project-plan.md). Increase the booking check from six minutes to seven, leaving the other timings intact. Keep the cutoff at 06:18 and departure at 06:20.

| Schedule | Ready before | Ready after |
| --- | --- | --- |
| Serial | 06:20 | 06:21 |
| Parallel | 06:14 | 06:15 |
| Four-minute delay | 06:18 | 06:19 |
| Five-minute delay | 06:19 | 06:20 |

The timeline must extend past departure. The four-minute delay now misses the cutoff. Check the figure, spoken explanation, selectable log, presenter notes and printed conclusion. Then make loading take longer than the booking check and confirm that the later finish governs readiness. These are future integration tests. The current figure covers the original timings.
