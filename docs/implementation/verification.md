# Foundation verification receipt

Verified on 2026-10-20 with Incan 0.5.1 on macOS, using a task-local Oven cache. This records development verification, not release conformance.

| Boundary | Result |
| --- | --- |
| Source-current library bake and build | Passed through `tools/build-examples` |
| Incan package tests | 89 passed: existing 69 plus 20 executable binding/target tests |
| Root executable authoring path | Passed; emitted index, plan, stylesheet and browser modules |
| Independent course package | Built and published through `pub::pallay` |
| Independent Koheesio package | Built and published through `pub::pallay`; 90 fixture runs |
| Generated browser tests | 7 passed, including Incan reference parity, receipt hashes and DOM binding lifecycle |
| Real browser Koheesio | Run switching, task selection/toggle, keyboard activation, matrix cell selection, task table, source perspective, fixture logs, pane collapse, dock expansion and clear selection passed |
| Real browser course | Progression to each section, disabled final next control and teaching-note disclosure passed |
| Browser error logs | No errors in checked consumers |
| Primary checkout preservation | All 45 recorded inherited paths matched the pre-work manifest |

The checked commands are in the [root README](../../README.md) and [authoring guide](../authoring.md). Generated `receipt.json` and `reference.json` accompany each consumer publication. The build wrapper records the compiler version and executable hash. No generated output was hand-edited.

The original visual review included a local screenshot. The public verification record describes the checks without distributing that capture.

A broad `git diff --check` still reports pre-existing whitespace in the inherited positioning paper and its index. Those files were preserved; they are not newly introduced implementation formatting defects.

See [status](status.md) for remaining release obligations and [compiler compatibility](compiler-compatibility.md) for installed-toolchain workarounds. In particular, this is not native/Omerus, full product migration or a completed Pallay 0.1 release.
