# Pallay Diagrams authoring test drives

**Product design draft.** These scenarios describe the intended experience. All sketch syntax, Incan helpers, UI controls and tool names below are illustrative proposals. They are not instructions for running the existing lab. See the [evaluation plan](diagram-evaluation.md) for proof requirements.

## Start with the reader

A reader wants to know whether a payment waits for its audit record to be written. The diagram needs to distinguish accepting a payment, queuing an event and writing the record. Color alone cannot carry that distinction.

A writer opens the playground and pastes a short sketch. No account, project file, profile selection, coordinates or installation should be needed to see the first preview.

```text
architecture "Payment processing"
Client -> API -> Payments
API -> Queue : enqueue accepted payment
Queue -> Audit : deliver event
```

This first draft leaves a question open. Is the API waiting for Audit? The editor should expose the relationship kind and make it easy to clarify. A word like “Queue” alone should never determine delivery guarantees. The writer explicitly marks delivery as an event.

```text
Queue ~> Audit : deliver event
```

The preview labels the event, distinguishes the arrowhead and generates an editable text explanation. It avoids claims about successful delivery, retries or durability that the author never declared. A preview should remain useful for an incomplete line, with a precise indication of what has yet to parse.

### Grow into Incan

A developer needs this architecture in many service guides. Try an ordinary Incan builder with stable handles and a pure function that returns a reusable value.

```incan
def payment_platform() -> Diagram:
    mut platform = Architecture("Payment processing")
    client = platform.actor("client", "Client")
    api = platform.service("api", "API")
    payments = platform.store("payments", "Payments")
    queue = platform.queue("queue", "Queue")
    audit = platform.service("audit", "Audit")

    platform.connect(client, api)
    platform.connect(api, payments)
    platform.connect(api, queue, label="enqueue accepted payment")
    platform.event(queue, audit, label="deliver event")
    return platform.diagram()
```

The richer example also declares roles. To compare it with the sketch, add equivalent roles and explicit IDs to the sketch or compare only shared facts. Test a record constructor alongside the builder. Measure completion, discoverability, compiler diagnostics, reuse, verbosity and the cost of changing one relationship. Avoid deciding fluent syntax by appearance alone.

A team can generate components from a catalogue, reuse a subgraph twice with scoped IDs and select a view. An agent should be able to trace an element to its generator. A canvas cannot safely reverse arbitrary loops into source. Save a placement override against a stable generated ID. For a semantic change, show the origin and propose a source patch or an explicit extracted snapshot. Explain when the snapshot will stop following its generator.

## Control without mandatory configuration

| Level | Author action | Stored effect |
| --- | --- | --- |
| Automatic | Draw the diagram | Nothing extra |
| Global | Change to portrait, compact or top-to-bottom | Frame or direction preference |
| Relative | Keep Audit below API | Persistent relation between stable IDs |
| Structural | Align peer services or keep them in the same rank | Alignment or rank instruction |
| Routing | Leave via the east port and avoid a boundary | Port or route constraint on an identified edge |
| Pinned | Keep a node in a particular grid slot | Scoped pin with conflict reporting |
| Approved | Keep the reviewed layout | Versioned plan with explicit refresh policy |

Do not force users through every level. Offer the least restrictive instruction that explains a drag, preview its consequences and let the user choose a stronger pin. Store precise coordinates in the scene. Evaluate a future expert geometry mode separately if real Studio use requires it.

### A second visit

1. Ask for a documentation view and a wide slide. Show alternatives at their actual sizes, with crossings, smallest type, unresolved preferences and changed items. Suppress nearly identical candidates.
2. Select Audit. Choose “Keep below API” by keyboard or drag. Preview the instruction and affected routes. Save only the instruction in the layout sidecar.
3. Reopen offline. Add Fraud Review between API and Payments. Identify both retired and new relationships. Preserve the audit instruction. Highlight movement outside the edited path and explain any forced displacement.
4. Rename the visible label to “Audit writer” while retaining the ID. The instruction survives. Delete the endpoint and display the unresolved reference with remap, remove and undo options.
5. Apply “Keep API below Audit” while the original constraint remains hard. Point at both instructions, show the cycle and offer to relax either. Preserve the last accepted result until a valid edit is committed.
6. Undo the conflicting instruction alone. Reopen the slide and confirm that a document-only preference did not leak into it.

Example feedback for the conflict follows.

```text
layout.order-cycle    Cannot satisfy both vertical positions.
payments.layout.comic    Audit below API
slide.layout.comic       API below Audit

Keep the shared rule, replace it for this slide, or make one preference optional.
```

### Editor behavior worth testing

- Select an item in the picture and focus its declaration, outline entry and related findings. Navigate in reverse. Preserve selection through a successful redraw.
- Present a synchronized source view, visual canvas, searchable outline and inspector. Keep the first view simple. Advanced controls appear when a relevant object is selected.
- Separate view changes such as zoom from author edits. Provide keyboard movement, route selection, focus indication, undo groups and a reset limited to the selected scope.
- Preview a semantic diff separately from layout and style diffs. A drag across an ownership lane requests confirmation of the ownership edit or returns the item to its lane.
- Preserve comments, whitespace and unrelated declarations when patching editable source. Detect a changed base before applying a proposal. Offer rebase, inspect or discard. Keep the last saved source recoverable after a failed render.
- A reflow never silently deletes a label, reverses a relationship, changes a guard, truncates a role or converts a request into an event. Reveal essential hover details on focus and in the static reading alternative.

## Choose a diagram by the question

Offer a searchable catalogue with examples, supported operations and limits. Begin with deterministic guidance. “Who owns each step?” suggests lanes. “What happened in which order?” suggests sequence. “How long did it take?” suggests a timeline. If the input lacks timestamps or ownership, explain what information would be required. Avoid inventing missing data.

The table is a design inventory. During D0 expand each row into a small typed Incan test drive with expected facts, a matching sketch where expressible, one edit and a negative fixture. The compact expressions below illustrate the key typed operation. Implementing a row requires a full authoring, layout, validation, rendering and accessibility path.

| Family and candidate views | Incan design probe | Default and permitted edit | Refusal or fidelity test |
| --- | --- | --- | --- |
| Directed graphs · architecture, high-level overview, delta, flowchart, dependency, data flow, deployment, medallion | `flow.branch(review, approved, "yes")` | Rank forward paths, separate return paths, move a port | A conditional choice cannot turn into parallel work |
| State and lifecycle · state machine, IT state | `machine.transition(draft, live, guard="approved")` | Place initial state first, route loops outside, reorder peers | Preserve guard and effect, reject an outgoing terminal transition |
| Work · swimlane, procedure chart, process, steps, event modeling | `work.step(review, owner=steward)` | Align stages across lanes, move a column | Refuse unknown owner, distinguish reordering from reassignment |
| Hierarchy · tree, organization chart, mind map | `org.reports_to(analyst, lead)` | Balance subtrees, set sibling order | Detect a reporting cycle, identify multiple parents |
| Interaction · sequence, fragments, lifelines | `trace.reply(fetch, "found")` | Place messages in declared order, reorder actors | Preserve self-calls, activation depth and response pairing |
| Records · ER, database schema, UML class | `schema.references(order.customer, customer.id)` | Allocate row ports, change entry side | Reject missing field, preserve multiplicity and optionality |
| Containment · nested, layers, pyramid, packet structure | `packet.field("flags", bits=4)` | Pack measured children or ordered bits, adjust grouping | Preserve offsets, reject overlapping fields and false membership |
| Time and planning · timeline, Gantt, schedule network | `schedule.task(build, start, finish)` | Map real intervals, change tick density or label side | Refuse inverted durations, preserve concurrency and critical paths |
| Collaboration · kanban, journey, story map, service blueprint | `journey.touchpoint(stage, channel)` | Place by stage and role, reorder rows | Distinguish an empty cell from an unknown step |
| Comparison · quadrant, matrix, security matrix, heatmap, Wardley | `grid.place(item, maturity, visibility)` | Use declared scales, move a label | A label move cannot change the measured point |
| Quantities · bar, line, scatter, waterfall, box plot, unit grid | `plot.series("Latency", samples, unit="ms")` | Choose readable ticks, change range with disclosure | Distinguish zero and missing, flag excluded data and misleading baselines |
| Weighted · Sankey and treemap | `flows.transfer(source, sink, amount)` | Allocate widths or areas proportionally, reorder siblings | Detect unexplained totals, preserve values after layout |
| Radial · loop, radar, polar | `radar.axis("Cost", scale)` | Allocate angles, rotate starting axis | Preserve scale and series alignment |
| Specialized · fishbone, Git graph, Venn, traceability, integration | `history.merge(main, change)` | Use family rules, reorder branch tracks | Preserve parentage, set membership or requirements evidence |

Stress the shared model with a sequence, an ER diagram and a Gantt chart before freezing it. Their ordering, attachment and metric constraints differ. <!-- Previous scope, superseded by D3 and D4. Reserve projection-heavy axonometric and exploded views, specialist SBGN notation and sketch treatments for explicit research. --> Brand-specific layouts belong in reusable consumer profiles or compositions.

### Three ways to extend the toolkit

Include all three in the D0 test drives. A hand-drawn appearance changes marks, a projection changes where parts appear, and a notation determines which statements the drawing can express. The expressions below are design probes.

| Author request | Incan design probe | Expected change | Refusal or fidelity test |
| --- | --- | --- | --- |
| “Give the payment flow a sketchy whiteboard look.” | `drawing.strokes("sketchy", seed=17)` | D3 · Change the line treatment while preserving the approved layout | Reject a treatment that makes two arrow endings indistinguishable |
| “Show how the layers of this enclosure fit together.” | `assembly.axonometric(view="isometric")` | D4 · Project parts with declared depth and allow an exploded view | Ask for missing depth or layer order before depicting physical placement |
| “Draw this supplied map in SBGN Process Description.” | `map = SBGN.process_description(level=1, version="2.1")` | D4 · Use the chosen language's glyphs, arc roles and attachment rules | Flag an invalid endpoint or a symbol from another language and preserve the source |

**Sketchy strokes.** Keep the compact input sketch and visual treatment independent. Derive variation from the saved seed and stable mark ID in local coordinates. Bound deviations near junctions and reserve the full painted extent. Keep labels readable and critical markers exact. Compare with a clean rendering and undo the style change in one action.

**Axonometric views.** Give parts named attachment points and a common coordinate space. Let the author select a cover, lift it along the assembly axis and switch back to a flat view. Distinguish a display offset from a change in the physical assembly. Keep leaders attached, resolve hidden lines and explain occluded parts in the reading alternative. An exploded view uses the same part IDs.

**SBGN.** Follow the [SBGN specifications](https://sbgn.github.io/specifications). Start with Process Description Level 1 Version 2.1 and document the supported subset. Use a supplied abstract map with labels A and B. Move a label while preserving the process, its inputs, outputs and arc roles. Diagnose unsupported marks individually. Qualify Entity Relationship and Activity Flow separately at D8. Keep SBGN Entity Relationship distinct from database ER diagrams. Require a reviewed mapping before proposing a change of notation.

### Two examples that force different layout rules

```incan
mut work = Swimlane("Publish a report")
draft = work.step("draft", owner="analyst")
review = work.step("review", owner="steward")
publish = work.step("publish", owner="platform")
work.handoff(draft, review)
work.handoff(review, publish, when="approved")
work.handoff(review, draft, when="revise")
```

A grid can infer forward stages and route revision back outside the main path. Two simultaneous reviews can occupy the same column in distinct lanes. A document can reorder the lanes without changing who approves publication.

```incan
mut schema = Schema("Orders")
customer = schema.entity("customer")
order = schema.entity("order")
key = schema.key(customer, "id")
buyer = schema.field(order, "customer_id")
schema.references(buyer, key, optional=false)
```

A compact slide may collapse unreferenced fields. A referenced field needs a visible port or an explicit accessible mapping. A table-level line alone loses which field is constrained.

## Editorial design system

Start with excellent defaults and an optional consumer profile. Keep domain roles independent of style. A dashed request remains a request. Focal emphasis, technical tags and sensitivity are separate attributes. A visual marker alone cannot enforce a privacy policy.

| Concern | Behavior to demonstrate |
| --- | --- |
| Type and spacing | Measured labels, wrapping, technical identifiers, consistent rhythm, clear hierarchy and unsupported-glyph diagnostics |
| Shape and line | Boundary-aware ports, labeled branches, distinct arrowheads, row attachments, unobscured joins and discriminable crossings |
| Color and emphasis | Small focal set, readable contrast and a monochrome proof that preserves meaning |
| Legend and annotation | Derive the legend from visible distinctions, reserve note space, flag unused keys and explain necessary symbols |
| Density | Recommend a split when tracing paths becomes hard. Keep stable overview-to-detail references and let the author decline |
| Accessibility | Meaningful title, description, reading order, textual relationships, keyboard support and a data table for quantitative views |
| Frames | Test a narrow documentation column, widescreen slide and print. Recompose before shrinking text below the profile minimum |

Use type-specific editorial warnings. A nine-node architecture and a twelve-task schedule need different guidance. Calibrate thresholds through reader tasks. Each finding should say which items are involved, what was measured, what a reader risks missing and which reversible change may help. Avoid generic “make it prettier” advice.

## Agent workflow

Prove each proposed operation first as a pure Incan call. Give the CLI, lab and MCP adapters the same versioned requests, results and diagnostics. Limit input bytes, object counts, nesting, candidate work and output size. Report exhaustion distinctly from infeasibility.

| Proposed operation | Result |
| --- | --- |
| `diagram_types`, `diagram_suggest` | Capabilities, examples, likely family, alternatives and missing facts |
| `diagram_import` | Proposed meaning, source map and fidelity ledger |
| `diagram_layout` | Candidates, resolved plan, reasons, quality and conflicts |
| `diagram_render` | Target output with resource and provenance information |
| `diagram_check` | Independent findings and the actual scope checked |
| `diagram_compare` | Semantic, placement, appearance and diagnostic differences |
| `diagram_improve` | Bounded patch against an identified base, expected effect and unchanged facts |

A useful first repair is to move a label that obscures a handoff. Require the agent to inspect the finding, propose a placement-only edit, render it, compare semantic identities and show the result. Stop on no improvement, a stale base or the attempt budget. Any persistence happens through the authoring host after review. Tool declarations alone do not prove working client discovery and invocation.

## Distribution as a developer experience

Start with a shareable static SVG and a local CLI that works on a clean machine. A repository can keep its existing Markdown renderer and commit generated assets. A later plugin can render fences directly. Document how to regenerate and check drift in either setup.

A playground should offer a paste target, example gallery, editable preview and downloadable source with its layout. Make local versus remote processing explicit. A packaged browser library requires an offline example with verified fonts and no runtime network dependency. A VS Code extension should reuse the engine for preview, source navigation and in-place fixes. A CI action should annotate the changed declaration and attach a before/after artifact.

Pallay Docs proves publishing and captions. Deck proves reframing. Studio proves durable editing and review. Omerus can supply native interaction mechanisms once the same operations are demonstrated on the first targets. Evaluate each distribution route by the shortest successful first render and a real second edit.
