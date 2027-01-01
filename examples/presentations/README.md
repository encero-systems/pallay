# The 6:20 Ferry

A rehearsal for [Pallay Presentations](../../presentations.project-plan.md). The ferry leaves at 06:20. Closing the ramp takes two minutes. Can the crews finish by 06:18? The passenger list is ready before vehicles board, so checking it can start as soon as the ramp passes inspection.

Open `ferry.html` in a current browser. Compare **One job at a time** and **Check while loading** at 06:18. Then compare a four-minute delay with a five-minute delay. Select a clock time to inspect it. Play from start runs the entire score. Pause holds the sample across branch changes. To replay, select a time and then Play from start. Resume if still paused. With reduced motion, select times directly.

## Reproduce the rehearsal

Install the [public dev.17 kit](../../docs/implementation/dev17.md). The ferry imports the root library through `pub::pallay`. Start in the repository root.

```sh
set -e
cd examples/presentations
oven lock --check
oven build src/main.incn target/bin --locked
./target/bin/ferry
./target/bin/ferry cue gate
cp still.html target/gate.html
./target/bin/ferry frame 360
cmp target/gate.html still.html
pwd
```

The example writes one offline HTML file with embedded fonts and their licenses. The two inspection commands produce identical motion-free HTML. Unknown cues and frames outside 0 through 400 are errors. For tests use a fresh test home and run `oven test --locked tests --fail-on-empty` before building. See [Incan #4935](https://github.com/encero-systems/incan/issues/4935).

The [MCP authoring companion](../../tools/mcp/README.md) imports [departure](src/lib.incn). It exports the same schedules as COMIC. Ask for the scene example, then compare `ferry`, `parallel`, `delay4` and `delay5` at cue `gate`. One hundred units on a task channel represent one minute of work.

## Edit one dependency

In [ferry.incn](src/ferry.incn), `crossing(parallel, delay)` links the booking check to either `loaded` or `inspected`. The two six-minute tasks have equal duration, so the booking check always finishes last or ties with loading. If their lengths change, compute the join using the later end and update the story and boundary tests. Each simulated minute lasts 20 frames. Each frame lasts 50 ms in playback. Channel progress counts hundredths of a simulated minute.

- [Timeline](../../src/presentations/timeline.incn) validates linear whole-minute tracks. `at_cue(name)` and `at_frame(frame)` return a sampled pose. [Pallay typography](../../src/typography.incn) provides `measure_text(text, size, widths)`, which uses the supplied Pallay Sans 600 advances with kerning and ligatures off. Unknown glyphs fail.
- [Chart](../../src/presentations/chart.incn) checks the clock labels, sizes the title lane and emits a single growing fill per job. It uses the same chart for stills and playback.
- [Preview](../../src/presentations/player.incn) takes the heading, views, start minute, shared stop names, widths and trusted bundled font CSS. The Incan target emits the styles. No script is needed. The four schedules share five inspection times and eight keyframe definitions.

This is one interactive figure from the eight-slide acceptance script. It does not yet include a deck shell, presenter shortcuts, a continuous scrubber, moving-label collision checks or a separate handout. The plot scrolls horizontally on narrow screens. See [the presentation plan](../../presentations.project-plan.md) for the remaining work.
