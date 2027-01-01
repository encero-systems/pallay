# Pallay Motion browser player

Start with [opening()](src/main.incn). These values direct the weave in the website and the downloadable starter.

```incan
pub def opening() -> MotionPlayer:
    return MotionPlayer(
        playback=Playback(damping_ms=120, drag_pixels=135),
        lens=Lens(orbit_span=854.0),
        textile=Textile(fibers=73),
        spiral=Spiral(center=222.0, rise=122.0),
        scatter=Scatter(particles=520))
```

Increase damping to 180 ms, rebuild and release a strand. Reduce the number of fibers to 36 and compare the close-up. The [clock scores](../../examples/motion-web/opening/opening.incn) and [strand palette](../../examples/motion-web/opening/loom.incn) belong to the production. The stage and shader operators belong to this player.

## Build and inspect

Use the locked Incan 0.6.0-dev.17 toolchain and WABT. From the repository root choose a fresh absolute output directory and set INCAN_HOME. Put wat2wasm on PATH or set WAT2WASM to its absolute path.

```sh
export OUT="$PWD/target/opening"
bash examples/motion-web/opening/build.sh
```

Serve only `$OUT/web` over HTTP. The publisher builds the site, extracts weave.zip, builds the player inside the extraction and compares the WebAssembly, sampler, renderer and starter entry point byte for byte. It exercises three independent changes to the clock speed. See [the standalone instructions](../../examples/motion-web/opening/WEAVE.md).

| PALLAY_PLAYER | Outputs |
| --- | --- |
| site (default) | Full stage, bare stage, three slowed editions, renderer, sampler, kernel and a separate test module |
| starter | Bare stage, renderer, sampler and kernel in OUT/web |
| managed | Embedded classic runtime and sampler in the staged Pallay document profile at OUT |
| probe | ES module and kernel in OUT/web for numeric and document tests |

Each profile emits player.wat outside the site's public files. Build from tools/player with `oven build src/main.incn "$OUT/engine" --locked` and run `"$OUT/engine/player"` from the same directory. Managed and probe builds require the repository's document adapters.

## What executes where

- [Playback](src/playback.incn), [projection](src/lens.incn) and [the field and span evaluator](src/machine.incn) lower through typed operations to WebAssembly text. WABT assembles the binary. This target covers the Motion primitives used here. It cannot compile arbitrary Incan for the browser.
- [Browser bindings](src/bindings.incn) generate ES modules from trusted calls and expressions. [Clock loading](src/clock.incn) accepts the canonical single-scene COMIC form and validates numeric bounds, spans and channel names. [Stage](src/stage.incn) checks the expected channels for each clock. [Transport](src/transport.incn) forwards events and applies state transitions.
- [Fabric](src/fabric.incn) and [optics](src/optics.incn) build shader programs. [Surface](src/surface.incn) shares the weave geometry and depth rules for picking and drawing. A one-pixel ID pass reads the visible strand and contact coordinate. Readback cost on physical tablets remains unmeasured.
- The [managed profile](src/package_web.incn) shares the kernel and sampler. Existing multi-score COMIC, field and SVG document adapters are still authored in JavaScript. Managed pages can restart multiple named slots from a single validated button. The opening runs independently of those adapters.

## Check the displayed geometry

Run the [opening suite](../../examples/motion-web/opening/README.md) against the full site. Separately, create a private test copy of the output and substitute the generated [test entry point](src/proof.incn) for its stage.

```sh
mkdir "$OUT/probe"
cp "$OUT/web/"{weave.html,site.css,pallay.svg,motion.mjs,motion.wasm,weave.mjs,camera.comic,light.comic,pluck.comic} "$OUT/probe/"
cp "$OUT/proof-pick.mjs" "$OUT/probe/stage.mjs"
```

Serve that folder separately and open weave.html. Wait for the title to start with PASS and the body to have id `accepted`. A failure replaces the page with the reason. The reference pose assumes the published dimensions, nine crossings and six spirals. It checks empty sky, pause and pointer release too. Keep this probe out of the web distribution.
