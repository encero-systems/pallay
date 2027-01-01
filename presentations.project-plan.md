# Pallay Presentations · The 6:20 Ferry

## North Star

An engineer explains why a departure was missed. Halfway through the explanation someone asks, “What if the paperwork started earlier?” The presenter pauses, changes one choice and backs up to the moment the routes diverge. The bars, clock and explanation agree. A colleague opens the same file offline and prints an answer that still makes sense.

An author writes Incan, gives events meaningful names and connects drawings to them. Pallay owns playback, layout, validation and publication. A second author can reproduce the result with a documented kit and edit one dependency without knowing how browsers animate a rectangle. All numbers and organizations in this exercise are fictional.

Use the acceptance checklist below to record release evidence. This plan is a delivery contract for a development preview. It does not declare the proposed API stable.

## Work backward from a successful talk

| Final proof | Required before it | Milestone |
| --- | --- | --- |
| A fresh author reproduces, changes and republishes the talk from an isolated kit | Versioned examples, signatures, checksums, locked builds, COMIC capability catalog and honest unsupported cases | Author kit |
| The presenter can teach from one local file and print eight pages | Stable slide identities, notes outside audience output, overview, focus restoration, printable alternate outcomes | Deck |
| A reviewer can jump straight to the disputed frame | Named cue and frame inspection using the production renderer, diagnostics with slide and layer IDs | Inspection |
| A presenter can change course mid-sentence | One transport for timed play, pause, next, back, replay, branch changes, keyboard and touch | Playback |
| A changed dependency retimes every visual | One resolved Motion score, typed bindings for geometry, opacity and narration, explicit frame rate and hold behavior | Animation |
| A single timeline reads clearly, even at the edges | Measured labels, matching embedded fonts, anchors, collision detection and deterministic layout | Typography |

Start with typography and animation on slide 2. Add direct inspection before tuning transitions. Exercise the same scene under playback controls, then assemble the deck. Verify the author kit against the complete deck. P0 includes the full authoring and delivery path. P1 covers the technical components and independent kit qualification required to claim the complete demo.

## Eight-slide acceptance script

The fictional North Quay line opens at 06:00. Closing the ramp takes two minutes. Both crews must finish **by 06:18**, inclusive, to start closing in time for a 06:20 departure. In this example the paperwork checks the booking list, so it can run alongside loading after inspection. Loading must always wait for inspection. These are fixture rules.

| Slide | What the audience sees and does | Evidence |
| --- | --- | --- |
| 1 · The 6:20 Ferry | A dock, a departure, a question. Why was a ferry ready at 06:20 still late? | Cover and invitation. No assumed scheduling vocabulary. |
| 2 · Two minutes late | Play a sequential inspection (8 min), loading (6) and paperwork check (6). Pause at 06:18. | Timeline A. Exactly four of six paperwork minutes have elapsed. Ready at 06:20. |
| 3 · What actually has to wait? | Follow the dependency arrows. Toggle paperwork between waiting for loading and waiting for inspection. | Figure 1. Downward and horizontal arrows follow their final segment. Loading always follows inspection. |
| 4 · Change one dependency | Highlight the one-line change to the paperwork prerequisite in a small Incan program. | Mark removed and added lines with text as well as color. No external tokenizer. |
| 5 · Four minutes to spare | Watch loading and paperwork run together. Advance to the join. | Timeline B. Both end at 06:14. The saved six minutes include the previous two-minute deficit. |
| 6 · Spend the margin | Switch a four-minute inspection delay on and off while paused. | Figure 2 and timeline C. Ready at 06:18 with delay. A further minute misses the cutoff. |
| 7 · Check the log | Pick one of four runs and inspect its clock, completion and reason. | Serial, parallel, parallel +4, parallel +5 give 20, 14, 18, 19. One selected run and one visible log. |
| 8 · Which dependency would you remove? | Return to the original question with the two outcomes side by side. | Explain why removing an unnecessary wait worked. Keep real prerequisites visible. |

## Independent revision

Use the [seven-minute booking change](docs/architecture/portable-projects.md#rehearsal-for-an-independent-edit) to check that another author can revise every edition with the supported offline kit. Keep all five P0s and the public author kit usable without a production service.

## Architecture and capability intake

- [Motion score](src/weave/motion/score.incn) owns frame arithmetic, dependency resolution, cue identity and sampled values. Reuse Scene, Score and Pose. Store only authored cues and inputs in COMIC. Reconstruct geometry from the selected frame. Preserve semantic order when several actions share a cue.
- [Pallay typography](src/typography.incn) and [layout checks](examples/diagram-lab/src/quality.incn) establish measured advance widths and bounds. Use the same embedded face with kerning and ligatures disabled. Report unsupported glyphs. Extend [illustration](src/document/illustration.incn) without changing existing five-argument calls. Measure the actual label and keep it within its assigned lane. Check simultaneous visible bounds across animation, including between cues.
- [Paged controls](src/targets/paged.incn) demonstrate keyboard navigation and a rotation timeline. Reuse their interaction rules where appropriate. Replace page-specific clocks with a shared state consisting of slide ID, frame, selected alternatives, transport mode and return focus. Pausing freezes the sample. Previous and next choose strictly earlier and later cue times. Replay resets to the start. A branch switch preserves elapsed time and clamps at the new duration. Changes never trigger side effects from earlier frames.
- [Publication](src/targets/publication_web.incn) owns document validation and delivery. Keep text in [typed nodes](src/document/tree.incn), escape at the existing boundary, and restrict generated selectors to validated identities. Reuse [switches](src/weave/switches.incn) for boolean decisions. Multiple choices should have a single typed value. Use no consumer script or authored markup. Generate browser styles in the Incan target. Reject unsupported motion rather than approximating it silently.
- Reconcile with #10, #12–14 and #16–17. Do not copy a second runtime into the deck. General-purpose contracts belong in the library. Ferry calculations and words belong in the example. Exclude video export, editor UI, hosted services and unrelated compiler changes.

## Proof before expansion

1. **Red.** Write Incan tests for boundaries, zero progress, retiming, labels and invalid cues before adding the module. Include a reversed seek and an out-of-range request. A missing import alone is insufficient evidence of behavior.
2. **Green.** Render slide 2 using the same data at rest, on a named cue, during play and for print. Change only the paperwork dependency. Assert exact arrival times and that the clock, narration and bar agree. Check one rendered bar per task regardless of duration.
3. **Refine.** Reuse the renderer in the other two schedules and a non-ferry diagram. At 375, 768, 1024 and 1440 CSS pixels check zoom, focus, touch targets, wrapping, alternate endings and motion preference. Inspect every cue, neighboring frames, a long label and two captions crossing between cues. Verify no hidden branch is counted as a collision.
4. **Rehearse.** Open offline, advance across a slide boundary, pause, change scenario, seek backward, replay, open overview and resume. Ignore shortcuts in text fields and focused native controls. Compare direct entry and replay for equal inputs. Print separate outcomes. No network request, code execution from prose, clipped text, leaked speaker notes or invisible focus.
5. **Qualify.** Compare same-host locked outputs from two clean installations. Give another author a kit and one edit. Record toolchain identity, wall times, emitted bytes, keyframe count, changes and output hashes. Target under 500 nonblank deck and deck-helper lines combined. Report library lines separately. No handwritten JavaScript, HTML, SVG or animation CSS. Compare with the field report's approximate 1,020 Incan lines, 130 script lines and 400 keyframe blocks without treating those observations as benchmarks.

## Documentation and ownership

Document the isolated example commands, component signatures, timing units, errors, determinism and current limits alongside the fixture. Add docstrings to shared Incan types. Update [authoring](docs/authoring.md), the public kit and release notes when a supported profile ships. The kit must distinguish what a browser can play from what an installed toolchain can rebuild. No Rust changes or compiler release work are required for this slice.

## Success criteria

- [ ] All eight slides and four synthetic outcomes pass the script above.
- [ ] Inspection, projection and presenter state agree for every tested journey.
- [ ] An independent author edits, rebuilds and presents offline without private dependencies.
- [ ] Narrow checks and full-package status are reported separately. A preview is not a full release.

## Gate

| Scope | Command or evidence | Required result |
| --- | --- | --- |
| Isolated example | Follow [the fixture instructions](examples/presentations/README.md) to stage source, then run `oven lock --check` and `oven test --locked tests` | Exact development build, behavioral assertions pass |
| Native generation | `oven build src/main.incn bin --locked` and `./bin/ferry` in the staged project | One self-contained output. Repeat and compare bytes. |
| Library at integration | `incan build --lib` and `incan test tests` from the repository root | Compatible full package and downstream imports verified before release |
| Human and agent review | Eight-slide script above and a fresh consumer edit | Report scope, exact build, output sizes and regressions. Do not substitute static tests for visual inspection. |
