# Scroll with Pallay Motion

A visitor flicks upward once. The scene plays from the beginning and keeps moving when the finger lifts. Pulling farther accelerates the shot. Reversing the gesture lets the visitor stop on a specific moment.

The experimental dev.17 Motion Web profile exposes `on_scroll` through `pub::pallay`. Generate the profile with `tools/prepare-motion-web`. When replacing an already admitted local copy, use `oven update pallay` before rebuilding the consumer.

## Link the camera directly to the page

```incan
camera = on_scroll("camera", "story", "stage")
out = lower_motion_web(app, body, [mount], true, "", scroll=[camera])
```

Use a finite score for the camera slot. Give the outer section the ID `story`. Place a sticky element with ID `stage` inside it, with the camera slot inside that element. Set the sticky element's top to zero. A 200vh section around a 100vh stage gives one viewport of travel. The section can start below other content. The first and last positions sample the endpoints. Pausing mid-scroll holds the current frame.

## Play a cinematic opening

The Incan homepage uses the same API with a free-running introduction, a measured destination and three ambient layers.

```incan
flight = on_scroll("passage", "journey", "orbit-stage").after("first").dock("title", "masthead")
playback = flight.autoplay(2100).fast_forward_on_scroll().pause_with("hold-orbit")
transition = playback.ambient(["sky", "orbit"]).opening_layer("night", 120)
out = lower_motion_web(app, body, mounts, true, controls(), scroll=[transition])
```

- `after` lets the opening play until the named cue. Scrubbing back to zero returns to that cue. The available score interval runs from the cue to the end of the score.
- `autoplay` sets the intended wall-clock duration in milliseconds. Each track in the score supplies its own easing. Slow paints can extend playback. Reverse input always returns control to the visitor.
- `fast_forward_on_scroll` converts additional forward travel into speed. A single upward swipe at the top of the stage starts the clock before release. Ordinary anchor navigation and multi-touch retain native handling.
- `pause_with` binds a button by document ID. Paused visitors can still scrub manually. Supply an accessible name and a visible paused state using the button's `data-paused` attribute.
- `ambient` groups independent looping slots under that pause control. Compact screens suspend those layers during travel. `opening_layer` fades an idle layer by the given thousandth of travel, then sleeps it. Here the cutoff is 12%.
- `dock` uses an asset-local source ID and a fixed destination ID in the document. Measure a stationary wrapper and move the artwork inside it. The pin receives `--pm-dock-x`, `--pm-dock-y` and `--pm-dock-scale` for center translation and width ratio, plus `--pm-source-x`, `--pm-source-y`, `--pm-source-width` and `--pm-source-height` in slot coordinates. The score determines when to apply them.

## Content and accessibility

Use each section, controller slot, ambient slot and pause button for one role. Keep sections independent. Invalid references and conflicting ownership fail lowering with no partial output. Static pages should omit the scroll declarations. For reduced motion the controller skips playback and seeking. Supply a readable document layout with both states reachable without animation.

An optional browser adapter can observe `pallay:progress` on the camera slot. Its detail carries progress from 0 to 1000, score time in milliseconds, arrival state, pause state and reduced motion. Dispatch `pallay:navigate` with detail `start` or `end` for explicit jumps. Keep labels, keyboard focus, narrative changes and artwork-specific anchor locations with the production.

## Verification

The managed checks cover manual and cinematic modes, bad cues, missing anchors, invalid duration, competing layers, duplicate owners and static output. The WebGL player shares scroll distance and normalized progress with the document target. Its camera playback and rendering remain stage-specific.
