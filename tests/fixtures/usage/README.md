# Regex usage capture

This fixture is a portable projection of an archived Incan 0.6.0-dev.6 documentation sidecar for [regex 1.12.3](https://crates.io/crates/regex/1.12.3). The original capture has SHA-256 `a6d1071b664846eac2bbb6174c0d03afbdc9c3ee55c64e2983edbf2f4a055117`. The [projection](../../../checks/src/portable.incn) checks the source, dependencies, inspection and execution evidence before and after projection. Every field of the resulting usage reference must match except the bundle digest. The test pins the resulting bytes.

The sidecar retains its original JSON format. It includes the unchanged example, execution report, lock, receipt, inspection, Rust inspector cache, the referenced Regex source and its MIT and Apache-2.0 notices. It selects only the required Cargo metadata and Rustdoc sections and makes Rustdoc source paths relative. The original source and receipt bindings remain intact. This is a historical regression fixture. It makes no claim that dev.17 ran the old producer.

The normal test run needs no archive. A maintainer with the original capture can reproduce and compare the fixture from `checks` after building the downstream checker. Set `PALLAY_USAGE_CAPTURE` to the original file for that invocation only.

```sh
PALLAY_USAGE_CAPTURE="$capture" ./target/bin/pallay_checks
cmp target/regex-1.12.3.bundle ../tests/fixtures/usage/regex-1.12.3.bundle
```

Set `PALLAY_DOCS_ROOT` only when intentionally testing a full external capture at `target/api-inputs/loaf-usage/bundle.json` beneath that root. Give the test runner read permission for the capture directory.
