# Build the Pallay weave

The animation in web/ is ready to play. Serve that folder over HTTP with a static server that supports JavaScript modules. For example, with Node and http-server available, run `npx http-server web -a 127.0.0.1 -p 8080 -c-1` from this folder. Visit http://127.0.0.1:8080/. Opening the file directly can block modules and the three COMIC requests.

## Rebuild

Use Incan and Oven 0.6.0-dev.17 on Apple Silicon. In this directory run

```sh
oven --version
oven build src/main.incn bin --locked
./bin/threads
```

Refresh the browser after each change. Keep the web directory in place. The build regenerates the HTML, SVGs and three COMIC programs alongside the included browser runtime. This is a working copy of the homepage scene with shorter captions.

## Try three experiments

1. In src/loom.incn change the color of iris from #9460d9 to #60efc5. Rebuild and compare the strand in the close-up and the compact mark in web/symbol.svg.
2. In src/main.incn replace program(camera,20) with program(camera,40). Press Play. The 450-tick pullback now takes 18 seconds. Scrub by hand and the same poses still appear at the same slider positions.
3. Restore the camera to 20. Change program(touch,20) to program(touch,40). Tap a strand. The ripple lasts twice as long. To slow only the glint instead, restore touch and change the 20 in program(light,20,light.start_of("breath")) to 40.

## What draws the fibers?

Loom supplies the geometry and six colors. The scores in src/main.incn describe motion. The player in player/src binds the browser, compiles the playback equations to WebAssembly, and builds the WebGL 2 shaders. Without WebGL the browser shows the woven vector. Reduced motion keeps the drawing still and skips the animated transition.

## Rebuild the player

Use the same toolchain and put WABT's wat2wasm on your PATH. From the project root run

```sh
export OUT="$PWD"
cd player
oven build src/main.incn "$OUT/engine" --locked
PALLAY_PLAYER=starter "$OUT/engine/player"
cd ..
```

Try changing `damping_ms` in `opening()` in player/src/main.incn from 120 to 180 and release a pulled strand. Try changing `fibers` in the same function from 73 to 36. Rebuild the player and reload the page after each edit. The same geometry and depth rules select and draw the strands. The browser requests COMIC over HTTP even on localhost.
