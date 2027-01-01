# Build Pallay on dev.17

## Install the public toolchain

The verified host is Apple silicon macOS with Xcode Command Line Tools, rustup, and Rust 1.98.0 plus rustc-dev. Download the [public preview kit](https://github.com/encero-systems/incan-pub-playground/releases/tag/pallay-dev17-59da4ef7), its SHA256SUMS and README. Follow the kit instructions to verify the archive and install in a new absolute `INCAN_HOME`. This is an unsigned development compiler. Only use it where your software policy allows it. Keep the same environment when changing into the checkout.

| Input | Expected value |
| --- | --- |
| Incan and Oven | `0.6.0-dev.17` |
| Archive SHA-256 | `7cc8a4a305ef79a22ca1dfc5be5b81af8ea907ec93e88c14043ea33bf624cb58` |
| Oven toolchain identity | `59da4ef72f085ca3dec758e5b8f2e98b8a70595091e370ae794ec3caf43cbb39` |

The root lock contains Pallay and twelve toolchain entries. The existing Markdown and case-matching adapters consume pinned public Loaves from this kit. There is no need to clone Incan, supply a private registry, install a site generator or regenerate Motion assets.

## Choose the order before running Oven

**Running tests?** Start with [native regression tests](#native-regression-tests) in a fresh installation. On dev.17, building a path consumer first can prevent later tests from starting in that home. See [Incan #4935](https://github.com/encero-systems/incan/issues/4935). Run the build in a separate fresh checkout or return to its root after the tests.

**Only building?** Start below. Use a fresh test home if you decide to run tests later.

## Build from a checkout

Run in Bash or Zsh at the repository root.

```sh
set -e
incan --version
oven --version
oven lock --check
oven build src/lib.incn --locked --report json
oven build src/main.incn target/bin --locked
./target/bin/pallay
./target/bin/pallay examples
(
  cd checks
  oven lock --check
  oven build src/main.incn target/bin --locked
  ./target/bin/pallay_checks
)
```

Look for a library artifact in the report, `PallayDisclosure` from the executable and two publication digests. The downstream package compares the compiled Unicode table to the source file byte for byte, measures a caption and samples a Motion score. Run [the ferry](../../examples/presentations/README.md) to compare a named cue with its frame. See [the MCP server](../../tools/mcp/README.md) for a read-only agent interface.

If Oven reports drift, verify the installation and checkout before doing anything else. The root manifest is `loaf.toml` and the lock is `oven.lock`. The web consumers, checks, ferry, diagram example and MCP all import Pallay through relative paths. MCP also imports the two examples. Refresh the example locks before the MCP lock. In the MCP package run separate updates for `pallay`, `pallay_diagram_lab` and `ferry` as needed. When deliberately changing library source, review the dependency changes, run `oven update pallay` in each consumer, then recheck its lock. Keep these updates out of the normal build.

## Native regression tests

Tests consume Pallay through the public package. On dev.17, run tests first in a fresh installation before building consumers. [Incan #4935](https://github.com/encero-systems/incan/issues/4935) reproduces the build-first failure `checked library namespace publication was never encoded` with a tiny path dependency. Restarting Oven alone did not help. Keep your normal installation intact and use an isolated test home. A successful build alone does not demonstrate test execution.

For the optional browser adapter tests, obtain [Mermaid 11.16.0](https://registry.npmjs.org/mermaid/-/mermaid-11.16.0.tgz) and [the pinned notice](https://raw.githubusercontent.com/encero-systems/incan/main/workspaces/docs-site/docs/shared/vendor/LICENSE.mermaid). Place `package/dist/mermaid.min.js` and `LICENSE.mermaid` in the staged `checks/tests/fixtures` folder. Pallay checks both digests. The npm package's own license file differs from this fixture.

```sh
test ! -e checks/tests
cp -R tests checks/tests
cd checks
mkdir -p target/fixtures
# Place the two pinned files in tests/fixtures before running this suite.
export PALLAY_TEST_MERMAID_RUNTIME="$PWD/tests/fixtures/mermaid.min.js"
export PALLAY_TEST_MERMAID_LICENSE="$PWD/tests/fixtures/LICENSE.mermaid"
oven test --locked tests --fail-on-empty \
  --allow host.fs.read:path="$PWD/tests/fixtures" \
  --allow host.fs.read:path="$PWD/target/fixtures" \
  --allow host.fs.write:path="$PWD/target/fixtures" \
  --allow host.env.read
```

The [portable Regex fixture](../../tests/fixtures/usage/README.md) runs both historical checks locally. Leave `PALLAY_DOCS_ROOT` unset for a normal run.

## Browser and catalog regression tests

After building both web examples, start at the repository root with Node and npm. This uses a disposable jsdom installation and the precise public catalog revision in [legacy provenance](../../tests/fixtures/catalog/legacy-provenance.json). An omitted comparator skips the full 1,311-entry check.

```sh
set -e
qa=$(mktemp -d)
npm install --prefix "$qa" --ignore-scripts --no-audit --no-fund jsdom@26.1.0
curl -fsSL https://raw.githubusercontent.com/encero-systems/incan-pub-playground/06532051f92975ff44dec98efec1308ef891f43a/assets/registry/search.json -o "$qa/search.json"
PALLAY_JSDOM_PATH="$qa/node_modules/jsdom" \
PALLAY_CATALOG_COMPARATOR="$qa/search.json" \
PALLAY_CATALOG_COMPARATOR_SHA256=9dd7d65ad8b7aa00e12d551105e4256266c5e444fc4937f8d89673b006c2bfdc \
node --test tests/*.test.mjs tests/browser/*.test.mjs
```

## Regenerate only when editing inputs

- The [catalog carrier](../../tools/catalog-carrier/src/main.incn) writes escaped Incan from the Unicode projection. After changing the upstream table, run `oven build src/main.incn target/bin --locked` and `./target/bin/carrier` in `tools/catalog-carrier`. Verify with the downstream check.
- The [player](../../tools/player/README.md) generates the managed runtime, bindings and numeric helpers. Use WABT 1.0.39 for regeneration. Create a fresh output directory with `src/targets` beneath it, build the player, and run it from `tools/player` with `OUT` set to that absolute directory and `PALLAY_PLAYER=managed`. Compare the three generated Incan files before accepting them. The checked-in copies keep WABT out of the build.
- The [font inventory](../../assets/fonts/README.md) identifies source files and notices. No font generation runs on checkout.
