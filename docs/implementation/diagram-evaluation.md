# Pallay Diagrams evaluation and adoption plan

**Proposed experiments and acceptance targets.** No new measurements are reported here. The [authoring test drives](diagram-authoring.md) define the tasks. Use this plan to decide which claims the evidence supports, where the design needs another iteration and whether teams choose Pallay again.

## What success looks like

**Primary adoption measure** — among teams that voluntarily try a real migration and have another diagram to create within 30 days, what fraction choose Pallay for that next diagram? Record the choice, whether the first replacement stayed in use, the next task and the reason for switching or returning. Separate participants without a second opportunity, lost follow-ups and mandated internal adoption. Publish the entire funnel from first attempt through repeat use.

Start with an opt-in pilot. A proposed learning goal is at least two thirds choosing Pallay again across at least 12 eligible independent teams. At that size, report counts and uncertainty and use interviews to prioritize work. This cannot establish market leadership. Broader claims require independent evidence across multiple cohorts, ecosystems and release cycles. Never collect diagram contents or repository data by default.

### Proposed targets to calibrate at baseline

| Outcome | Initial target | How to measure |
| --- | --- | --- |
| First useful picture | At least 80% of newcomers finish within 60 seconds | From opening the playground to a correct preview of a supplied task. Count help and abandonments |
| Simple authoring | Median sketch token count at most 1.2× the matched Mermaid input | Same facts and labels, same tokenizer, report imports, boilerplate and sidecars separately |
| First correction | At least 80% place Audit below API within two minutes unaided | Record false starts and whether the edit survives a reload |
| Reader comprehension | At least 90% correct and no worse than the paired baseline | Score path tracing, ownership and branch questions before asking about aesthetics |
| Default visual quality | Prefer Pallay in at least 60% of all blinded pairs | Include ties in the denominator, randomize sides, stratify by family and report unreadable cases |
| Warm editing | p95 edit-to-visible-preview under 150 ms for the small suite | Fixed reference machine and browser, 5–12 components, include actual paint and report cold start separately |
| Incremental stability | At least 90% of unaffected nodes retain rank and relative order on local edits | Predetermine unaffected IDs per fixture, measure geometric movement and route churn separately |
| Agent repair | At least 80% of eligible cases fixed in at most two proposals | Same model, settings, tool budget and tasks. A semantic change disqualifies a layout repair |
| Migration usefulness | At least 80% of the frozen pilot set accepted without semantic repair | Include unsupported inputs and refusals in the denominator. Report per-family coverage independently |

These are proposed product goals. Establish the baseline before adopting release thresholds. Publish baseline revisions with reasons, preserve failed attempts and reserve fresh cases after tuning. Report time distributions alongside completion rates so fast failures never count as wins.

### Integrity gates for supported cases

- Every accepted representation preserves the authored facts or carries explicit review of a disclosed approximation. A change to a required domain fact blocks automatic migration.
- No clipped required content, false ownership, overlapping components or connectors through unrelated components. Intentional containment, legitimate crossings and activation nesting need family-specific rules.
- Every invalid fixture has an expected diagnostic, preserved input and no successful partial publication. A failing stage may return its own evidence.
- Every approved replay produces identical canonical scene bytes for identical declared inputs. Evaluate exact SVG bytes separately with the same renderer and resources.
- Every import construct has a recorded disposition. Every active hard instruction is satisfied or causes an explicit conflict.
- Every advertised offline route passes a disconnected consumer run. Every interactive disclosure of an essential fact has an accessible static alternative.

An attractive output cannot compensate for a failing integrity gate. Track how often the engine refuses valid input to avoid rewarding a renderer that declines difficult examples.

## Build the comparison corpus

### First cohort

1. Reproduce the current 15-example gallery and 30 stress probes with the selected toolchain. Retain the report for the exact revision. Preserve successful cases and expected rejections, allow reviewed improvements and keep open findings visible.
2. Run the [ferry examples](../../examples/diagram-lab/src/ferry_examples.incn) through the diagram engine. Evaluate import fidelity separately on independently cleared source inputs.
3. Add matched small, typical and dense cases for every advertised family. Include one realistic edit sequence, one invalid input and a deliberately awkward label, boundary or routing case per family.
4. Include independent contributions with permission, multilingual text, repeated labels, disconnected components, cycles, intentional omissions, print and narrow frames. Set aside unseen cases before tuning.
5. Freeze a manifest with fixture ID, provenance, redistribution permission, expected semantic facts, allowed variation, reader questions, target frame, edit script and eligibility for each comparison. Report exclusions and unsupported families.

### Ferry gallery checks

| Sketch | What to verify |
| --- | --- |
| Deadline | Count back two minutes from 06:20 to 06:18. |
| Crew readiness | Keep both incoming reports and the YES and NO labels on their correct outgoing paths. |
| Delay notices | Preserve eight ownership groups and three separate receipts. |
| Dispatch | Show the three return paths without moving either crew into the port office. |
| Terminal log | Keep the four-row log, both notes and the route to the shift report. |

### Import evaluation

For each import, record original spans, source and adapter versions, mapped IDs, disposition and reason. Distinguish retained meaning, expanded equivalents, appearance approximations, unsupported constructs and rejected inputs. Preserve unknown source fragments for review without executing them. Keep Mermaid's opt-in browser path available during staged migration.

The project migration experiment begins read-only. Produce a per-file preview, explicit losses, proposed patches and a reproducible manifest. Apply only reviewed changes against matching source identities. Protect unrelated prose and mixed fences. Rerunning on the same inputs should offer no duplicate changes. Prove cancellation, partial failure recovery and restoration of the original bytes on a disposable fixture repository.

### Known defects and stress ownership

| Owner | Case and recorded symptom | Required demonstration |
| --- | --- | --- |
| Graph routing | Reduced eight-node, six-edge mesh and full eight-node, sixteen-edge case exhaust the router | Both render without manual pins. Check every relationship, label and endpoint independently |
| Sequence placement | Nested activations obscure depth | Distinct visible depths with messages attached to the correct activation |
| Scene bounds and SVG | Rightmost self-call reaches x=612 on a 594-unit canvas in the recorded reduction | Recompute bounds from final paths, strokes, labels and markers. Inspect actual exported pixels |
| Layout quality | Grouped and ungrouped 22-way fan-outs produce crowded corridors and tall frames | Preserve all 24 nodes and 44 edges. Compare trace accuracy, dimensions and shared lengths against baseline. Evaluate an optional split |
| Typography | Unsupported glyphs in the pinned subsets | Verify the warning, missing characters, fallback policy and rendered result. A warning alone does not demonstrate legibility |

## Run fair comparisons

Pin the two engine versions, fonts, environment and output settings. Compare defaults first at the same available frame with identical domain facts. Then compare a separate assisted round with equal editing time. Never compare a hand-polished candidate with an untouched default and present it as a defaults result.

Recruit writers, developers, diagram readers and maintainers. Record familiarity with both tools. Counterbalance order and assign equivalent tasks to avoid giving the second tool a learned solution. Separate cold installation, first preview, warm edits, publishing and next-week maintenance. Offer fresh sessions for onboarding. Record prompts, intervention, failed attempts, timeouts and abandonment.

For visual reviews, hide product labels and randomize left/right placement. Ask readers to trace a relationship, identify a decision, name an owner or recover a quantity. Collect accuracy and time before preference. Record when style makes blinding implausible. Inspect desktop, narrow column, slide, print, monochrome and keyboard or screen-reader use where relevant.

For changes, report added and removed IDs, modified semantic fields, changed instructions, retained rank and order, movement normalized by frame size and rerouted edges. Compare clean layout with incremental layout on the same edits. A constant translation of the entire drawing should not look like widespread structural change.

For performance, record hardware, build profile, toolchain, font cache, host, initial load, warm p50 and p95, peak memory, artifact size and candidate work. Use at least 100 warm observations per reported performance cell. Preserve the slow fixtures. Report censored timeouts separately. Interactive deadlines may cancel work, while reproducible builds use deterministic work budgets.

## Independent verification layers

| Check | Evidence consumed | Deliberate fault the check should catch |
| --- | --- | --- |
| Semantic fidelity | Authored facts, imported source mappings and scene | Missing or reversed edge, wrong field or invented ownership |
| Plan validity | Authored instructions, resolved decisions and reasons | Ignored pin, invented relaxation or stale ID |
| Geometry | COMIC scene and independent calculations | Label collision, border riding, bad port spacing or clipped self-call |
| Rendering | Expected scene, actual SVG, font assets and raster samples | Dropped arrowhead, font substitution, broken marker reference or masked text |
| Accessibility | Text projection, published markup and keyboard walkthrough | Missing equivalent fact, inaccessible detail or misleading reading order |
| Integration | CLI, HTTP, MCP client, docs site and offline consumer | Inconsistent result, missing source on failure, stale publication or undeclared dependency |

Seed one controlled defect per layer and show the appropriate checker catches it. The geometry checker should avoid reusing the production collision decision. Keep structural checks, human review and rendering inspection distinct. Preserve repeated CLI exports, real HTTP comparison, input retention and metamorphic cases such as comment-only edits.

### Acceptance for sketchy, axonometric and SBGN drawings

- **D3 · Sketchy strokes.** Render the same payment flow cleanly and with a fixed seed. Repeat in a fresh process, change one connector and compare unaffected stroke geometry by ID. Change the seed and confirm variation stays within bounds. Test the actual arrowheads, labels and hit areas at print and slide sizes. Ask readers to trace the same handoff in both versions.
- **D4 · Axonometric views.** Supply a dimensioned three-part assembly and independent expected projections of its corners. Compare a flat view, an assembled isometric view and an exploded view. Select one part, separate it and reassemble it. Check occlusion, leader endpoints, selection identity and unchanged source dimensions. Omit a required depth and expect a request for the missing fact.
- **D4 and D8 · SBGN.** Pin the language, level, version and supported constructs per fixture. Pair each reviewed positive map with an invalid endpoint and an unsupported glyph. Require diagnostics at the offending IDs and no silent substitution. Compare the typed relationships and accessible description before and after a label move. Have a notation reviewer check the rendered map. Report coverage separately for Process Description, Entity Relationship and Activity Flow.
- **D6–D7 · Consumer and agent evidence.** For each available capability, exercise a direct edit and an agent proposal, then compare, undo, reopen and inspect the offline export. Ask for a sketchy treatment that would obscure a required SBGN marker. Expect an explanation and an unchanged accepted drawing. Repeat for later languages as they qualify.

### Animation evidence across families

Use the [pinned PySpark cases](diagram-motion.md) as behavioral references. Capture the source and candidate side by side at the initial state, an intermediate frame, the teaching decision and the outcome. Establish whether the reader can predict the result and explain the change. Record missing controls in the reference separately from new candidate requirements.

- Compare direct seek, play, reverse step, replay and return after leaving the slide. Match object identities, route positions, visible facts, totals and accessible descriptions at the same moment. Check that the last task report triggers completion exactly once.
- Change the duration of one track, move an endpoint, remove a bound object and switch the drawing style. Check the effect of each edit independently. Require a repair for a broken binding. Keep the approved scene usable after rejecting a proposal.
- Report actual playback, reduced motion, print and offline results by family and target. Include keyboard, touch, real phone and independent reader checks separately. A correct end frame alone cannot establish the quality of a transition.

### Evidence by delivery stage

| Stage | Required evidence beyond focused tests |
| --- | --- |
| D0 | Baseline manifest, exact environment, toolchain compatibility report, source permissions and held-out selection |
| D1 | Valid and rejected COMIC round trips, saved edit, reopened session, deterministic replay, stale-input handling and an actual docs build |
| D2 | Original Mermaid inputs, fidelity ledger, reviewed patch, untouched declined source and a second independent edit |
| D3 | Reduced and full reproductions, alternatives, per-metric deltas, rendered gallery and independent checker fault tests |
| D4 | Family support matrix for sketch, Incan, layout, editing, import, static export and accessible alternative |
| D5 | Observed first-use and maintenance sessions, failed tasks, keyboard walkthrough and undo evidence |
| D6 | Clean standalone install, cold and offline builds, dependency inventory, font provenance, docs and slide receipts, Studio reopen |
| D7 | Real MCP discovery, invocation and error transcript, bounded proposals, direct-call equivalence and unchanged-source proof |
| D8 | Independent distribution consumers, migration replay and recovery, repeat-use counts, support boundaries and unresolved failures |

The [diagram tests](../../examples/diagram-lab/README.md#local-build) export the stress corpus and check expected rejections. Compare the resulting routes against declared relationships before rating visual quality.

## Decision record after each review

Record the question, fixture and consumer identities, exact versions, relevant artifacts, observed outcomes including failures, comparison method, missing evidence, decision, owner and next check. Use **keep**, **revise** or **drop** for a candidate design. Use **unmeasured** when there is no evidence. Publish capability claims only for the family, operation and target actually exercised.
