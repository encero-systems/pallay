# Drawing through code in Pallay

**Product proposal · December 18, 2026.** A companion to the [diagram evaluation guide](diagram-evaluation.md). The examples describe work to qualify. They do not establish an API or report shipped capabilities.

## What an author should be able to ask

> Draw a sheet of paper for a booklet workshop. Show how the right edge meets the left edge. Let me stop halfway, see the crease and then unfold it. Keep the labels outside the paper.

The agent draws the paper from geometry, inspects the result at the requested size and offers a working explanation. The author taps the free edge and asks, “Mark this corner so I can follow it.” The same corner stays marked through the fold, the reverse motion and the printable sequence. A later request for handmade paper texture can leave the drawing, motion and labels intact.

An author who asks for a payment queue needs a different kind of help. Which operation blocks the caller matters more than which curve looks best. Diagram families carry that meaning and can lay out an entire flow from a few facts. Make diagrams the first complete use of a drawing toolkit that also lets an agent construct a shape it has never seen in a catalog.

## What the agent works with

Keep authored inputs distinct from the resolved scene. A diagram owns its nodes, relationships and placement instructions. A drawing can own points, paths and dependencies directly. A composite can reference a measured diagram port for a callout. An edit to the callout must preserve the underlying relationship. When a port disappears, identify the broken reference and offer a repair before publication.

| Capability | What the agent can express |
| --- | --- |
| Construct | Points, lines, polylines, arcs, Bézier paths, closed contours, basic shapes and groups in named coordinate spaces |
| Compose | Local transforms, layers, clipping, masks, fills, strokes, markers, reusable symbols and instances with distinct IDs |
| Relate | Named anchors, endpoints, alignment, spacing, dimensions, guides, constraints and explicit units or schematic scale |
| Explain | Measured text, leaders, labels, reading order, descriptions, focus targets and links to the facts being illustrated |
| Vary | Parameters and dependencies, repeated elements, meaningful states and a controlled transition between states |
| Inspect | Bounds including paint, hit regions, source ownership, resolved geometry, hidden parts, conflicts and affected dependents |

Start with the subset exercised by the first diagram. Extract a shared operation when a second drawing needs it. Keep family rules such as arrow direction and sequence order with the family. Fonts, geometry, composition, hit testing, inspection and export should agree across families and free drawings. Store reusable symbols as editable authored content. A new subject should require no new application branch, keyword detector or renderer.

Use Incan for programmatic authoring, reusable constructions and the tool implementation. Give agents a bounded, typed way to propose the same constructions as data. A tool request carries no executable script, shell command, arbitrary SVG or network fetch. Trusted Incan code can calculate a drawing and submit it through the same checks. Keep Pallay Weave responsible for authored behavior, accessibility and target choices. Rendering backends supply mechanics.

## Let the agent change one visual decision at a time

Expose the [three authoring choices](diagram-authoring.md#three-ways-to-extend-the-toolkit) independently in discovery, inspection and comparison. Include compatible combinations and rejected alternatives with reasons.

- “Make this sketchy” changes the stroke treatment. Preserve the underlying geometry, meaning, selection and seed through redraws. A request to sketch a new diagram can still use clean lines.
- “Show this assembly from above at an angle” selects an axonometric view when the drawing has enough spatial information. Ask for missing relationships or propose a clearly labeled schematic. Keep the underlying parts editable.
- “Use SBGN” selects a notation. Inspect the declared language or ask which one the author needs. Validate the map before styling it. Keep notation-critical marks protected from stroke effects and generated image layers.

An agent should be able to propose sketchy lines on an axonometric assembly, then undo just the line treatment. Show the difference in the actual preview. The author should still be able to select the same part and change its position.

## Animate the accepted drawing

Use the [PySpark motion examples](diagram-motion.md) to teach the agent how to choose between revealing, tracing, moving, comparing and synchronizing. Inspect available targets and the current timeline before proposing a change. Preview the transition as well as the endpoints. Preserve protected marks and authored pauses across revisions. Let an author remove a motion track without redrawing the scene.

## Give agents a path from drawing to spatial authoring

When an author asks to inspect a drawing in 3D, discover the available target and inspect the underlying parts. Reuse supplied geometry or construct editable solids from confirmed dimensions, profiles and axes. Keep units and local coordinate spaces explicit. Ask for the missing fact when depth matters. An illustrative assumption needs a visible schematic label and review. A flat drawing or generated texture alone cannot establish the back of an object.

Let the agent inspect a part hierarchy, attach a label to a point on a part, propose a joint or a camera move, sample the view from several angles and report occluded labels. Keep moving the camera, opening an assembly for inspection and changing the physical design as distinct edits. Use the [Omerus walkthrough](diagram-motion.md#inspect-an-assembly-in-3d-through-omerus) to test each one.

## The tool loop

Extend the [diagram operations](diagram-authoring.md#agent-workflow) with shared drawing capabilities as each becomes usable. Prove each through direct Incan calls, then expose the same operations through the Lab and agent adapters. The following are tasks for tools, with names left open.

1. **Discover and inspect.** Report supported constructions, target sizes, available assets, selected IDs, author locks, current revision and limits. Read a subtree, its references and the facts that constrain it. Identify missing information before drawing a factual relationship.
2. **Construct or patch.** Submit a batch against a specific revision with new objects, parameters, constraints and intended edit scope. Return a candidate, affected IDs and source locations. Reject duplicate IDs, missing anchors, dependency cycles, invalid coordinates and stale revisions without mutating the original.
3. **Measure and render.** Resolve text and geometry for each requested frame. Return an inspectable scene, vector output, a rendered preview and optional detail crops. A text-only model can work from dimensions, relationships and diagnostics. Record which previews a vision-capable reviewer actually examined.
4. **Check and repair.** Distinguish invalid meaning, impossible constraints, clipping, collisions, illegible text and exhausted work limits. Return the offending IDs and location. Permit a local repair, then compare again. Stop on no improvement, a stale base or the attempt limit. Never relax a protected fact or author lock silently.
5. **Compare and decide.** Show meaning, geometry, style, motion, asset and accessibility changes separately. Include incidental movement. The host can accept an atomic change, decline it or restore a checkpoint. Preserve edit history and a versioned COMIC record or reference to the authored inputs, resources and resolved result.
6. **Publish and reopen.** Reopen without the original chat. Reproduce the accepted view or explain the missing dependency. Provide static SVG, print and an accessible description alongside any interactive experience. Run the exported experience offline without the Lab, agent or provider.

Bound bytes, primitives, path segments, nesting, instances after expansion, sampled states, render area and repair attempts. Report actual consumption and the first unmet limit. Avoid per-frame model calls. A skill should teach the agent when to choose a diagram family, how to construct an unfamiliar object, which measurements to inspect and when to ask for human judgment. Keep the skill examples and tool discovery tied to the installed version.

## Worked construction · one fold

Assume a thin rectangular sheet, a vertical center crease and a fixed camera. Draw the left half once. Give the moving half a local coordinate system hinged at the crease. This is illustrative construction math in sheet units, independent of the eventual tool syntax.

```text
width = 200
height = 120
hinge = width / 2
angle = progress * pi                         # progress in [0, 1]
x = hinge + distance * cos(angle)             # distance from hinge in [0, 100]
z = distance * sin(angle)
projected = (x + 0.30 * z, y - 0.20 * z)     # oblique view, y increases down
```

Project the four corners, draw the moving face above the fixed half, and distinguish front from back. Anchor a dot and a leader to the moving top corner. Reserve room above the sheet for its arc. At the edge-on instant, draw the visible edge and keep the label readable. The label belongs in screen space. A request to move its text changes the leader endpoint while preserving the hinge and corner track.

| Progress | Free top corner in sheet space (x, y, z) | What to check |
| --- | --- | --- |
| 0 | (200, 0, 0) | Sheet lies open |
| 0.5 | (100, 0, 100) | The flap stands upright and the tracked corner projects to (130, −20) |
| 1 | (0, 0, 0) | The free edge meets the left edge and the reverse face is visible |

Check the rigid distance from crease to free edge throughout the motion in sheet space. Verify the same corner identity when scrubbing backward, pausing, stepping, replaying and reopening. With reduced motion or on paper, show the three labeled states with the same markers and a short description of the change. Inspect intermediate frames for clipping and occlusion. A fade between stills cannot establish the fold.

The math belongs to the example's authored content. A second example could connect a crank and slider with a rod of fixed length. Reuse coordinates, dependencies and controls. Give the example its own constraint and check that the rod stays the same length. Neither example justifies a dedicated product tool for that mechanism.

## Later · combine line art with an image skill

Let the author choose whether the image supplies texture, a background or a region of an illustration. For the booklet, make one flat paper texture in sheet coordinates. Clip it to the faces and carry it through the fold. Keep the crease, corner, labels and controls live. Changing a label or replaying the fold costs no new generation.

1. Export a clean guide, optional region mask, target dimensions and registration points from the reviewed drawing. Keep private notes, unrelated layers and explanatory text out of the guide.
2. Discover whether the provider accepts the requested controls. Show the exact editable prompt, outgoing images and mask, provider, intended use and available cost information. Require explicit approval for that request. A changed input or paid retry needs a new decision.
3. Preview the returned pixels under the vector overlay. Compare against the guide, check protected regions and ask a reviewer to inspect misleading details. Refuse a misaligned result, or propose a correction confined to the affected region if supported. Keep the last accepted drawing usable when generation is declined, unsupported or fails.
4. Retain the approved prompt, input and output identities, provider and model, usage, rights information, placement transform and source revision. Store the accepted asset for offline use. Flag a stale alignment when the geometry changes. Allow the author to hide, replace or remove the image independently.

The host owns approval and dispatch. Pallay can compose an already supplied asset without an image service. Test composition first with a permitted local asset. Record a separate real provider run before claiming generation. Never use generated detail as evidence for measurements or factual labels.

## Proof before claiming generality

Run the [evaluation plan](diagram-evaluation.md) for diagrams. Add a separate transfer test for drawing.

- Freeze the application, tool schemas, agent skill, examples and asset catalog. Have an independent author pick two unrelated, previously unseen subjects after the freeze. Supply the facts, teaching question and source permissions. Include one relationship diagram and one spatial or mechanical explanation that needs a new construction.
- Start blank. Capture the real agent calls, authored source, renderings, repairs, rejected attempts, elapsed time, cost and human interventions. Record any custom engineering or added example as a failed transfer attempt. Repeat the same task with and without the skill under the same model and budget.
- Ask for one selected change in each drawing. Compare unaffected IDs and protected facts. Reopen, undo and replay. Check the actual slide, portrait, print and offline results. Have a reader answer the original question from the visual and from the accessible alternative.
- Report diagram quality, drawing transfer, controllable motion and image-assisted composition separately. Record what worked locally, what used a remote model, what a reviewer inspected and what a real phone user accomplished. A polished example only qualifies that example.
