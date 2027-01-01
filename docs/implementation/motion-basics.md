# Directing a scene in Pallay Motion

This experimental API is written in ordinary Incan. The reusable [score](../../src/weave/motion/score.incn) lives alongside [cues and holds](../../src/weave/motion/cues.incn).

## First movement

```incan
from weave.motion.score import Scene, Score, together, tween, fade_in

def reveal() -> Result[Score,str]:
    mut scene = Scene()
    scene.cue("look", 0)
    scene.after("answer", "look", 24)
    scene.at("answer", together([
        tween("label.y", 120, 80, 12),
        fade_in("label.opacity", 12)
    ]))
    return scene.resolve()
```

At 24 fps the answer begins after one second. On frame 30, the label is at 100 and half visible. Call `score.sample(30)` and read `pose.value("label.y")` and `pose.value("label.opacity")`. Sample any frame directly. Nothing advances in the background. The target decides how to draw the label.

## Time and composition

- Append named shots with `cut.shot(name, frames)` and check `cut.issue()` before drawing. The end of a shot belongs to the next shot. Within a shot, a movement of length N starts at its first value at 0 and reaches its last at N. Include that sample when the final pose needs to be visible.
- `cue` sets a frame. `after` anchors an offset to another cue, including a forward reference. `at` attaches a movement. A negative `delayed` offset provides anticipation before the cue. Before its first action a channel holds the starting value. Afterward it keeps the last value until another action begins.
- `together` starts actions simultaneously. `sequence` starts each action at the previous arrival. `wait` consumes frames without changing a channel. `stagger` offsets successive starts by a fixed gap. `repeat` expands a finite group. `until` freezes in-flight values at a cutoff and discards later starts. `score.cycle` wraps a positive duration for a repeating gesture.
- `linear` and `tween` interpolate integers. The latter uses cubic smoothstep quantized to thousandths. `fade_in` goes from 0 to 1000. `swing` rises, holds and returns, subtracting the rounded return displacement. This detail preserves the engine flame and the pilot’s glance on a one-pixel grid.
- Treat `resolve()` as the boundary before presentation. It returns an error on duplicate or missing cues, dependency cycles, invalid movements and overlapping writes to one channel. Adjacent spans can share a boundary. The later start wins. To blend concurrent movements, name the layers individually and compose them in the drawing.
- A required channel uses `value`, and an optional layer uses `optional` with a fallback. Cue and channel keys are strings. An unknown required lookup fails at sampling time. The score has no compile-time knowledge of a drawing's required channels. The current implementation caps each scene at 4,096 spans and checks conflicts pairwise.

## Inspect a real score

The [ferry rehearsal](../../examples/presentations/README.md) uses twenty frames for each simulated minute. The cutoff at 06:18 falls on frame 360. Inspect it using `./bin/ferry cue gate`, then use `./bin/ferry frame 360`. Both commands should produce identical HTML. Look one frame earlier and one frame later to see the progress change while the deadline stays fixed.

A keyframe or a named cue is a coordinate in time. Keep the decision about whether the ferry makes its departure in the authored schedule. The rendering target only needs to know which sample to draw.

The [actor API](../../src/weave/motion/objects.incn) distinguishes pixels, angles and frame counts. [Reel](../../src/weave/motion/comic.incn) stores a resolved score in COMIC. Keep the editable Incan source alongside it so you can change the dependencies and resolve the score again.
