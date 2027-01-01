# Pallay · Build a site that feels alive

Get started opens on the six strands that make up the homepage. Visitors can take the mark apart, recolor a strand and isolate camera, light and touch timing. The second project, Signal, turns an interactive network into a printable worksheet. Both archives include the Incan source, the required Pallay modules, a locked manifest and the generated result.

## Rehearse locally

Use an isolated Incan 0.6.0-dev.17 home on Apple Silicon, WABT, zip and unzip. Set INCAN_HOME and WAT2WASM to absolute paths for the toolchain home and wat2wasm executable. Choose a dedicated scratch directory for OUT. The publisher writes build products and a throwaway edited rehearsal there.

From the Pallay root, the compatibility launcher builds the locked Incan publisher and runs it.

```sh
export OUT="$PWD/target/opening"
bash examples/motion-web/opening/build.sh
```

To invoke the Incan publisher directly with the same environment, work from this example's publisher directory. Use an existing output directory and run `oven build src/main.incn "$OUT" --locked` followed by `"$OUT/publisher"`. Keep the working directory set to publisher when launching.

Serve only `$OUT/web` on loopback with an existing static server that supports JavaScript modules. The opening loads COMIC as text and instantiates WebAssembly from bytes. For the existing interaction checks use port 49874, set PLAYWRIGHT_MODULE and WEBKIT_BIN as needed, and run from the repository root.

```sh
URL_BASE=http://127.0.0.1:49874/weave.html node examples/motion-web/opening/check.mjs
```

## Source map

- [handbook.incn](handbook.incn) builds the standalone Docs page from the repository guides and Motion score signatures. The [workshop](workshop.incn) teaches the weave through the original, mint and isolated clock edits.
- The [document tree](../../../src/document/tree.incn) validates and escapes content. [Illustration primitives](../../../src/document/illustration.incn) and [controls](../../../src/document/controls.incn) build structured drawings and labeled switches. [Publication](../../../src/targets/publication_web.incn) and [stage](../../../src/targets/motion_stage.incn) are web target adapters. The publisher includes these framework sources in the downloads so each example can build independently.
- [publisher](publisher/src/main.incn) stages the local Motion sources, invokes Oven and WABT, compares the standalone project with the site output, and creates the project archives. It recompiles the extracted weave with three independent clock changes and a mint dye. The Signal rehearsal checks the four color and speed combinations. The rehearsal is a local deterministic check, with no autonomous agent or remote service.
- [homepage.incn](homepage.incn) composes the opening, Signal, worksheet preview and next steps. [studies.incn](studies.incn) owns the palette studies and dialogs. [timing.incn](timing.incn) supplies the six clock comparisons. Each uses the same [MotionStage](../../../src/targets/motion_stage.incn) as the downloadable project.
- [journey.incn](journey.incn) publishes the editions, developer guide and canonical COMIC records. A shared topic list supplies human and machine discovery. The release list describes the site previews.
- [signal.incn](signal.incn) owns the controls and score. [sky.incn](sky.incn) draws both editions with the same curves, masks and gradients. [signal_style.incn](signal_style.incn) supplies the stylesheet. Its linear progress channel becomes a browser path offset. The downloadable example includes the same Motion score module, a manifest, a locked graph, a standalone page and the repository license.
- [guide.incn](guide.incn) composes the chapters. [reading.incn](reading.incn) shares the navigation and footer with the other pages. [built_with_incan.incn](built_with_incan.incn) draws the linked badge as paths and gradients. The print stylesheet hides it.
- [press.incn](press.incn) produces the responsive styles and the printable edition. Open lesson.html and print to A4. Solid and dashed paths survive monochrome printing.
- [opening.incn](opening.incn) directs the camera, initial light and idle cycle, and local touch impulse. The three clocks are independent. Scrubbing the camera does not rewind the light.
- [loom.incn](loom.incn) defines the six original colors and common loom dimensions and writes the four SVG editions.
- [MotionPlayer](../../../tools/player/src/main.incn) composes the playback policy, camera, textile, spiral and light. [The player compiler](../../../tools/player/README.md) emits WebAssembly, shaders, controls and browser bindings. Drawing and picking use the same vertex path, fragment masking and depth test. The publisher builds the player again from the extracted download and compares the output.
- The [publication target](../../../src/targets/publication_web.incn) validates the whole document, including identifiers and local control references, before serializing it. Resource filenames are local to the flat output folder. The [stage](../../../tools/player/src/stage.incn), [styles](site.css) and [WebGL 2 renderer](../../../tools/player/src/surface.incn) remain separate. The host still runs the sample permission exercise on color study pages. The homepage uses the smaller player without that exercise.

## Acceptance

Open the tutorial and compare Strands, Crossings and Fibers. Switch to mint and check that the project download, displayed color and drawing change together. Extract the weave in a separate directory and follow [WEAVE.md](WEAVE.md). Check each of the slower versions against its own clock. Color edits and clock edits are independent exercises.

1. Play the weave, pull a strand, reverse the timeline, and inspect its three clocks. Select Lagoon or Ember on the color study page.
   Before scrolling, tap the gold strand near the teal crossing. Gold should spread between crossings and stay underneath teal throughout the rebound. At the middle of playback, follow each color to both tapered ends. Pull one across another and check that the bundle moves as a unit.
2. On the homepage select Relay offline, then Bypass relay. Verify the stopped pulse resumes on the direct route. Change color and speed, pause, and expand the Incan source. Check the same example under Get started and the separate Docs link on mobile.
3. In the guide, switch between Strands, Crossings and Fibers. Check that the caption follows each drawing, then select mint and confirm the listing and download match. Print the worksheet in monochrome with backgrounds disabled. A single A4 sheet should show a solid path through Relay and a dashed path directly to Haven.
4. Open Sharing permissions on the color study page. Toggle consent in the sample app. The fictional example illustrates two views of a rule. It sends no data and grants no actual authority.
5. Check the developer guide, capability limits and preview notes. Follow llms.txt into the COMIC files. Extract agent.zip into a clean folder and then extract signal.zip there. Follow authoring.comic with the stated compiler version. Confirm the results in validation.comic.

Physical tablet performance, a reusable browser renderer, native desktop and a general-purpose diagram editor remain separate work.

## Signal as a native authoring test

Open [the published example](https://encero-systems.github.io/incan-pub-playground/pallay/guide.html#try). Take Relay offline. The pulse stops. Bypass the broken relay, choose Aqua signal and Half speed, then download the project. Its transmission should use twelve seconds and aqua ink.

- `signal_section.incn` composes the homepage section. The guide and homepage use the same interactive figure from `signal.incn`.
- `routing` defines the switching rules in Weave. `proof.incn` independently checks the 32 combinations and 160 directed transitions. The publisher includes `signal-panel.comic` alongside the teaching projects.
- The web target derives selectors at build time from the checked rows. No site service is needed. Serve the entire output directory over HTTP, preserving filenames, with WebAssembly served as `application/wasm`.

## Homepage acceptance

1. Click Scroll to unweave. On the long homepage the destination is the end of the opening animation. The subsequent article should still be below it.
2. Open the mobile menu and check the nine links against the guide. Follow Showcase and open the printable lesson from the paper drawing.
3. Compare the three color studies, then choose Inspect source. The colors should match the active palette. Check that the mark dialog opens on the homepage and the color studies.
4. Open all three timing comparisons and switch between 20 ms and 40 ms. Only the selected clock should slow down. Check the chapter, displayed call and download for each rate.
5. The publisher checks for handwritten markup and escaped entities in all site author modules. The [publication tests](../../../tests/test_publication_web.incn) cover escaping, invalid resources, unresolved control targets and duplicate identities.

The website is a development preview. The opening still has a custom player. The guide, Docs, printable worksheet and standalone Signal page use the same validated document target as the homepage. See the [website release criteria](../../../docs/roadmap.md#website-dogfood-acceptance-contract).
