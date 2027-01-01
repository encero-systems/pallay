# Pallay authoring companion

Ask a local agent to check a diagram, propose an edit or explain what happens at a particular frame. The nine Incan tools work on supplied values. They have no file access tools, network listener, project execution or save operation. You decide which changes to accept.

## Connect

Install the [dev.17 kit](../../docs/implementation/dev17.md). From a clean checkout, use a fresh test home and run tests before building the executable because of [Incan #4935](https://github.com/encero-systems/incan/issues/4935).

```sh
set -e
cd tools/mcp
oven lock --check
oven test --locked tests --fail-on-empty
oven build src/main.incn target/bin --locked
echo "$PWD/target/bin/pallay_mcp"
```

Select local stdio in your client and use the printed absolute path as the executable. Leave arguments empty. Keep the installation and build directories in place. Start one process per client. Build separately so compiler output never enters the protocol stream.

## Try a diagram

> Get the diagram example. Inspect it, tell me where the Orders node sits, then propose changing the ingest edge label to “Read orders.” Show the preview and revised sketch. Leave my files alone.

1. `get_example(kind="diagram")` returns the editable publishing pipeline sketch. An agent can also supply your own sketch directly.
2. `inspect_diagram(source)` checks the [diagram vocabulary](../../examples/diagram-lab/README.md), semantic relationships, measured boxes and routed connectors. It returns a revision, dimensions, node positions, route counts and any placement warnings. A bad endpoint or an invalid layout returns an error.
3. `propose_diagram_edit(source, base, action, target, value)` uses the full revision including `sha256:`. For `label`, supply a named edge such as `ingest` and its new text. For `below`, supply the node to move and the anchor node ID. The tool checks the original bytes, computes a new layout, and returns candidate source and an SVG. Architecture sketches support these edits. A changed input requires fresh inspection.
4. `preview_diagram(source)` returns the inspection and standalone SVG without an edit. Send the original text again for each operation. Inspect first to keep the large embedded font payload out of ordinary checks.

A sketch may have up to 24,000 characters, 256 lines, 24 nodes and 64 connections. The [layout checks](../../examples/diagram-lab/src/quality.incn) cover measured text, group membership, overlaps and connector crossings. A geometry check cannot determine whether a diagram communicates the intended story.

## Try Motion

> Get the scene example. Compare all four schedules at the gate. Which crews finish in time? Show the track sheet for the sequential schedule.

`get_example(kind="scene")` returns a real COMIC Reel from [The 6:20 Ferry](../../examples/presentations/src/lib.incn). Pass that text unchanged as `source`.

- `inspect_scene(source, shot, cue, frame)` reports cue times, which cues have been reached and exact channel values. Select `shot="ferry", cue="gate", frame=-1` or `shot="ferry", cue="", frame=360`. Both report `papers = 400`. At the same instant `parallel` and `delay4` report 600, and `delay5` reports 500. The task takes six minutes, at 100 units per minute.
- `preview_scene` accepts the same arguments and adds a track sheet for up to 32 channels. The graphic shows intervals and the current playhead. Reconstructing arbitrary artwork from numeric channels requires the production's drawing code.

The [reader](../../src/weave/motion/comic.incn) checks the schema by re-encoding the reel and rejects invalid intervals, duplicate cues and overlapping writes. The inspection profile accepts up to 511 records after the header, one million frames and endpoints within one billion units of zero. It does not authorize an edit to a production. Use `Reel.reopen` against the approved score for that.

## Other tools

| Tool | Inputs | Example |
|---|---|---|
| `measure_caption` | `text`, `size` in px, `face` of title, body or mono | Gate in title at 14 px measures 29 px. |
| `inspect_markdown` | Inline `source` up to 8,192 characters | `# Hello` reports one heading and no diagnostics. |
| `sample_motion` | `curve` of linear or tween, `frames` duration, `frame` sample | Frame 5 of 20 gives 250/1000 for linear and 156/1000 for tween. |

The server uses Incan `std.mcp` for closed scalar schemas. The adapter implements the [2025-11-25 lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) and [tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) over [stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports). A request must fit on one line within 65,536 characters including JSON escaping. Successful previews include an embedded SVG resource with a content-derived URI. Clients that only display text can still read the report. The URI identifies the supplied bytes and is not a network address.
