# Animation across diagrams and drawings

**Diagram Lab proposal · December 18, 2026.** Motion should be an editable part of any [drawing](agent-drawing.md), including a drawing that was approved as a static illustration. This is a design and acceptance plan. The PySpark observations below come from source inspection. Playback comparisons remain open.

## Start with an existing picture

> Follow this request from the customer to the API. Pause when they get their answer. Then show the audit event making its way through the queue.

The author selects the request on the original diagram. An agent identifies the route and proposes three named moments with a preview of each. The author can play the proposal, tap the pause point, move it earlier, slow just the audit journey or remove the motion entirely. The existing drawing remains editable. A change to the diagram that reroutes an edge should also reroute the moving mark. A missing edge should identify the broken cue before publication.

Keep the experience simple. Offer **Animate** on a selected object, group or connection. Show one choice at a time when the intended path or ordering is ambiguous. Start with named moments that the author can step through. Expose timing, easing and overlapping tracks on demand. A presenter can hold at a question until they choose to continue.

## Learn from Mastering PySpark

Use [the pinned course][course] as a reference for behavior. Keep the example facts in the fixtures. The agent should solve the same kinds of problems for a new subject through shared Incan operations. The source scripts document behavior to compare, with no dependency on those scripts or their assets in the delivered player.

| Reference | What the source describes | Reusable capability to prove |
| --- | --- | --- |
| [Diagram controller][steps] | A step reveals items, marks the current group and updates the accessible announcement | Reveal, focus and narrate a group at a named point |
| [Join shuffle][shuffle] | Four labeled packets travel staggered routes to two destinations | Bind a traveler to an authored path and coordinate arrivals across paths |
| [All sales drawing][sales] and [join comparison][boats] | A canal image, individual barges and live labels show what happens to an unmatched sale under two rules | Move grouped artwork and data together, branch from common inputs and update totals on arrival |
| [Execution placement][reports] | Task completion and the arrival of its report at the driver happen separately. Stage completion waits for the reports | Coordinate concurrent actions, count distinct arrivals and release a waiting cue |
| [Growing input][stream] | A continuous current shares a clock with five finite row arrivals, playback controls and an accessible row count | Synchronize a continuous visual with discrete changes. Resume without adding rows twice |

### Worked comparison · follow sale s4

Hold the five source sales fixed. Mark the barge carrying sale s4, product M1, amount 10. Pause at the matching station before its fate is visible. Ask the learner to predict which records will reach the other side. Compare the two rules from the same starting state. The prediction pause is a proposed Studio addition.

| Rule | Visible outcome for s4 | Expected output from the source values |
| --- | --- | --- |
| Inner join | The unmatched barge drops out | 4 rows totaling 90 |
| Left join | It reaches the output with a null category | 5 rows totaling 100 |

Use one identity for the sale, its drawing group and its contribution to the count through explicit references. Scrub across the decision in either direction. At each position, the visible result, row count, total and accessible explanation must agree. Change the unmatched amount in a copy of the fixture and recompute the expected totals independently. Change only the travel speed and verify that the result stays the same. A recorded clip cannot satisfy these edits.

## What authors and agents can control

- **Target.** Address an object, group, anchor, path, layer, camera, label or readout by stable ID. A group can contain paths, live text and an approved image. Keep the publisher's last accepted still available.
- **Action.** Reveal, trace, highlight, move along a route, transform around an anchor, change a parameter, reframe, or show a derived value. Keep the line, arrowhead, moving object and annotation tied to the same resolved geometry. Let the author choose whether a label moves with its subject or stays upright in the frame.
- **Timing.** Support sequence, overlap, stagger, synchronization, waits for named events and explicit presenter holds. Distinguish authored time from presentation speed. Make loops and their stopping conditions explicit. Reject cyclic waits, ambiguous targets and competing writes to one property.
- **State.** Derive each view from the accepted scene, chosen branch, timeline position and declared inputs. Reaching the same point by playing, stepping, seeking or reopening should produce the same result. Preserve the author's stop points when changing duration. Keep playback position separate from edit history.
- **Revision.** Inspect the selected tracks and their dependents, preview at a named point or intermediate time, compare before and after, then accept or undo just the proposed change. Retiming a cue should leave source facts, geometry and unrelated tracks intact. Check a stale base before applying edits.

Evaluate how to extend the existing [Pallay paged controls][paged]. The current `SharedTimeline` holds `RotationTrack` entries. Preserve the working rotation examples and manual controls. Prove path travel, coordinated events, branching and arbitrary seeking separately. Keep authored semantics, validation, accessibility and target choices in Pallay Weave. Use existing target mechanisms for playback. A new course should need no bespoke JavaScript, CSS animation or model calls during playback.

## Apply motion across the catalog

| Drawing | Author request | Acceptance check |
| --- | --- | --- |
| Flow, sequence and state diagrams | “Follow this event, then show the reply.” | Preserve direction, message order and branch conditions. Follow the edited route after reflow. |
| Sketchy treatment | “Draw this path by hand, then send the marker along it.” | Reveal a fixed seeded stroke progressively. Pausing and replaying never regenerate the line. The marker stays on the visible route. |
| Axonometric and exploded views | “Lift the cover and pause when the connector becomes visible.” | Move parts in assembly coordinates before projection. Recompute occlusion and leader endpoints. Reassemble without changing dimensions. |
| SBGN | “Walk me through the selected relationships.” | Preserve validated glyphs, arc roles and direction. Keep explanatory highlights separate from the map. Label the sequence as a reading order unless supplied evidence supports actual timing. |
| Original line drawings | “Fold the sheet and follow this corner.” | Check the [hinge construction](agent-drawing.md) throughout movement, including reverse scrubbing. |
| Mixed artwork | “Move the illustrated object and keep its caption readable.” | Keep the approved texture registered to the moving shape, leave the caption editable and replay offline without requesting another image. |

Every new family should describe supported targets and actions, protected marks, and the static explanation. Report limitations per combination. Test a sketchy axonometric assembly with an image layer to catch defects that independent examples miss.

## One scene across chapters

Take [Lando Norris’s site](https://landonorris.com/) and [OFF+BRAND’s design account](https://www.itsoffbrand.com/our-work/lando-norris) as references for pacing, expressive type, motion and responsive interaction. Create an original visual language for the subject. Judge the continuity between a dramatic opening, a detailed explanation and an invitation to explore. Evaluate how a tap feels and how clearly a label arrives alongside the larger transitions.

### Design exercise · keep your eye on one part

The enclosure fills the frame. A narrow line picks out the seam of its cover. As the reader moves on, the title clears the silhouette and that same line becomes the leader for the cover label. The camera pulls back to reveal the assembly. At the inspection moment, the reader can lift the cover and locate the connector. Closing inspection restores the exact authored viewpoint and reading position. The selected connector carries into a final annotated drawing.

- **Author once in Incan.** Give the same object a stable identity across compositions. Use Pallay to declare the moments, responsive framing, focus order, interaction modes and consequences. Compose editable paths, masks, imagery, anchored labels and motion with Diagram Lab. Keep all custom behavior in authored Incan. Inspect generated artifacts and document runtime dependencies. No page-specific scripts, hand-wired animation libraries or external timeline editor should be needed.
- **Separate reading from inspection.** Map local reading progress to a bounded interval between named moments. Keep input reversible. Scrolling backward restores the drawing without undoing an answer or counting a second attempt. An explicit inspection action temporarily hands camera control to the reader. Exit restores the story. Preserve deep links, browser Back, ordinary scrolling and pinch zoom.
- **Give each target its own direction.** On a phone, reframe around the selected object, move labels clear of the touch area and provide tap equivalents for hover. In a deck, advance by named moments with the presenter in control. With reduced motion, show composed stills with the same selection and inspection choices. Keep the essential drawing available before optional textures or depth arrive.
- **Prove the experience.** Record forward and reverse journeys, direct entry midway, resize, phone rotation, failed asset loading and keyboard-only inspection. Check that the selected object stays recognizable at intermediate frames. Measure first usable view, interaction delay, dropped frames, peak memory and transferred bytes on the named devices. Report real iPhone observations separately from emulation. Compare blind reader comprehension and perceived continuity alongside frame timing.

The first browser exercise can use measured 2D layers. The future Omerus exercise should expose the same actions through actual spatial rendering, input and frame scheduling. Keep the two results separately identifiable.

## Inspect an assembly in 3D through Omerus

> Pause as the cover lifts. Let me look underneath, select the hidden connector and then return to the instructor’s view.

Use the same three-part enclosure as the axonometric exercise. Give the cover, connector and base stable identities, dimensions and attachment points. Store the teaching camera and the named pause with the presentation. Keep a learner’s temporary orbit, pan and zoom separate from the authored camera path.

1. Pause halfway through the lift in the projected view. Switch to 3D at that exact position. Orbit behind the assembly, inspect the underside and select the connector. A visible face must win a pick over a hidden face. Offer equivalent keyboard selection through the part list.
2. Keep the selected connector and its anchored label while changing the camera. Indicate occlusion when the cover blocks it. Restore the instructor’s camera without resetting the lift, then resume. Seek backward and replay. Check the same local transforms and part identities at each named moment.
3. Ask the agent to slow only the lift. Inspect the proposed duration and dependent pause, accept, undo, then reopen. Verify that dimensions, materials, other tracks and neighboring scenes remain unchanged. Switch back to the axonometric drawing and confirm the same selection and progress.
4. Disable 3D or interrupt rendering halfway through. Offer the projected view at the same moment with working controls and a text description. Include a labeled underside view in the printable sequence so the hidden connection remains teachable. Check that the reader can identify it in either version.

### What this exercise should teach us about the runtime

Treat 3D as one demanding use of a general interactive runtime. First trace a user action through the projected drawing. The host reports the selected part and the presentation clock. Pallay resolves the authored action, such as pausing at the inspection point. The target presents the result and reports frame timing and accessibility events. Now exercise the same action through a 3D pick or keyboard selection. Both should yield the same selected part and author-approved choices. A camera move alone cannot release a presenter hold or mark a learning activity complete.

Specify the required capabilities before choosing an implementation. Compare a browser preview and a later native target on input latency, incremental updates, host crossings, missing capabilities and recoverable errors. Include the packaged scene and its resources in inspection. Keep host-specific handles, DOM selectors and engine entity IDs out of saved authoring decisions.

An Incan vocabulary over Bevy is one candidate for complex scenes. Explore it against the same events, timing and selection trace before committing to a backend. Keep the authored experience usable with a different renderer. Pair a versioned scene with its approved presentation cues and target capabilities. When a revised scene loses a referenced part, flag the affected cue and require a new review before publication.

**Proposed division of work.** Author the scene, bindings, camera choices, actions and accessible alternatives in Incan through Pallay. Omerus would supply the native rendering, depth testing, input, picking and frame scheduling mechanisms. Return picked identities to Pallay to resolve the action. Keep one playback position for geometry, annotation and narration. Studio owns teaching intent, review and persistence. Follow the [ownership decision](../architecture/decisions/002-ownership-and-placement.md).

**Evidence.** Capture actual output from two authored cameras and a freely chosen third viewpoint. Record elapsed position, selected IDs, visible surfaces, frame times, memory use and recovery on the named device. Test the browser and iPhone independently of the native target. A projected fallback qualifies only that fallback. No 3D implementation or performance result is claimed here.

## Playback and publication

Give readers play, pause, replay, previous and next moment, and a seek control where time is continuous. Support touch and keyboard. Focused controls consume their own keys without advancing the deck. Pause on slide exit or when hidden. Return to the saved position without starting a second clock. Announce meaningful changes and user-directed seeks without announcing every frame.

Reduced motion should retain the teaching decisions through discrete states. Provide labeled stills and a reading alternative for print and targets with no playback. Preserve a prediction before the answer is revealed. Include everything required for disconnected playback in the published artifact. Compare the actual deck with Studio, Diagram Lab, image services and models unavailable.

<!-- References -->

[course]: https://github.com/dannyscodecorner/mastering-pyspark/tree/0f85b6d278f69bd1598de8a8daa873874bde5bd8
[steps]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/web/diagram-motion.js#L12-L77
[shuffle]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/web/join-boats.js#L92-L144
[sales]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/src/chapters/references/joins/join_all_sales.incn#L25-L90
[boats]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/web/join-boats.js#L26-L60
[reports]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/web/placement-motion.js#L26-L65
[stream]: https://github.com/dannyscodecorner/mastering-pyspark/blob/0f85b6d278f69bd1598de8a8daa873874bde5bd8/slides/web/streaming-input.js#L29-L155
[paged]: ../../src/targets/paged.incn
