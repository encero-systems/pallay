# Incan calls, derived from a baked Loaf

A publication-time experiment using **regex 1.12.3**. Every import, API name, receiver call, and returned-value call below was generated from the selected package's source export. The earlier handwritten usage program was not an input.

## What actually worked

| Public bindings | Candidate calls | Selected probes | Checked | Built | Reached at runtime |
| --- | --- | --- | --- | --- | --- |
| 40 | 83 | 15 | 13 | 13 | 13 |

**These are generated calling probes.** Empty strings, zero, and false come from an explicit type-based placeholder policy. A reached marker proves that execution passed that call. It does not assert a meaningful regex result, exhaustive API coverage, or safety for arbitrary packages.

## Where the information comes from

| Layer | Evidence |
| --- | --- |
| Baked Loaf | Selected package, version, target, features, sealed sources, compiled dependency closure |
| Publication-time source export | Public paths, reexports, inherent methods, receiver and return shapes, and Rust lifetime information |
| Incan generator | General import/call syntax, placeholder policy, constructor discovery, and a bounded selection policy |
| Compiler and execution | Acceptance of the exact generated source bytes, native build result, and reached markers |

The source export uses matching Rustdoc directly over the Loaf's sealed sources and dependency artifacts. It does not run Cargo or read a consumer's demand-driven inspector cache. Access to Rustdoc JSON currently uses development-only `RUSTC_BOOTSTRAP=1` with the matching installed toolchain.

**The Loaf itself does not yet carry a checked Incan calling-contract export.** Rustdoc is produced during this experiment, not extracted as an existing publication member. The general syntax projection belongs to this experimental Incan generator; it is not compiler-owned metadata.

## Generated probes

The selection takes the first two identities, sorted, in each structural category. Names are not handpicked. Each probe includes its complete generated Incan source; use the page contents to jump between calls.

### escape

**Checked, built, and reached** · free-function · Rust return: `String`

```incan
from rust::regex import escape as ApiFunction

pub def run() -> None:
    argument_0 = ""
    result = ApiFunction(argument_0)
    println("executed:regex@1.12.3::escape")

def main() -> None:
    run()
```

Source digest: `sha256:3bc64df1c02b7f929a112eb251a41be3f4c55c6640fa3a52c935568321345e1f`

### Regex.new

**Checked, built, and reached** · constructor · Rust return: `Regex`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            println("executed:regex@1.12.3::Regex::new")
        Err(_) => println("not reached:regex@1.12.3::Regex::new")

def main() -> None:
    run()
```

Source digest: `sha256:72333e10afef2aae2aba7a36045056059174c35a1b7653deb3fb13fe74a5211b`

### RegexBuilder.new

**Checked, built, and reached** · constructor · Rust return: `RegexBuilder`

```incan
from rust::regex import RegexBuilder as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    mut subject = ApiType.new(factory_argument_0)
    println("executed:regex@1.12.3::RegexBuilder::new")

def main() -> None:
    run()
```

Source digest: `sha256:b5d85144cc2245e5f6058e280241752dd522a7ae4260a02ec90680722b244b64`

### Regex.is_match

**Checked, built, and reached** · predicate · Rust return: `bool`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            result = subject.is_match(argument_0)
            println("executed:regex@1.12.3::Regex::is_match")
        Err(_) => println("not reached:regex@1.12.3::Regex::is_match")

def main() -> None:
    run()
```

Source digest: `sha256:b1bf1d0f8b92405b9aad4cfdb36fee6b922dc5ae043de91682a00985f718f60f`

### Regex.is_match_at

**Native build rejected** · predicate · Rust return: `bool`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            argument_1 = 0
            result = subject.is_match_at(argument_0, argument_1)
            println("executed:regex@1.12.3::Regex::is_match_at")
        Err(_) => println("not reached:regex@1.12.3::Regex::is_match_at")

def main() -> None:
    run()
```

Source digest: `sha256:9727682d8551043890af070a8254ff88d6a6ce7dac9035ec3f7e02e9108fdea6`

```text
type error: Type mismatch: expected 'usize', found 'int'
  --> src/main.incn:11:54
     |
  11 |             result = subject.is_match_at(argument_0, argument_1)
     |                                                      ^^^^^^^^^^

```

### Regex.capture_locations

**Checked, built, and reached** · method · Rust return: `CaptureLocations`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            result = subject.capture_locations()
            println("executed:regex@1.12.3::Regex::capture_locations")
        Err(_) => println("not reached:regex@1.12.3::Regex::capture_locations")

def main() -> None:
    run()
```

Source digest: `sha256:44b60c890ac3f12ac1409d7ce2fc46ec58bbc00abe38694f30b675645ca3e2ad`

### Regex.capture_names

**Checked, built, and reached** · method · Rust return: `CaptureNames<'_>`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            result = subject.capture_names()
            println("executed:regex@1.12.3::Regex::capture_names")
        Err(_) => println("not reached:regex@1.12.3::Regex::capture_names")

def main() -> None:
    run()
```

Source digest: `sha256:6ee8026b984284d4c5b4505f904154d4120cbf727e7752807bf191a308365a90`

### Regex.as_str

**Checked, built, and reached** · borrowed-return · Rust return: `&str`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            result = subject.as_str()
            println("executed:regex@1.12.3::Regex::as_str")
        Err(_) => println("not reached:regex@1.12.3::Regex::as_str")

def main() -> None:
    run()
```

Source digest: `sha256:19c22fcf727e95f06dae78b622bb5d712219fe2c718a88dbf0edf595c4687c7c`

### RegexSet.patterns

**Checked, built, and reached** · borrowed-return · Rust return: `&[String]`

```incan
from rust::regex import RegexSet as ApiType

pub def run() -> None:
    mut subject = ApiType.empty()
    result = subject.patterns()
    println("executed:regex@1.12.3::RegexSet::patterns")

def main() -> None:
    run()
```

Source digest: `sha256:7979df246055914e682ca07e4e18af317352ffbe40bd6bc6d172ef8b0d8c5870`

### RegexBuilder.case_insensitive

**Checked, built, and reached** · mutable-receiver · Rust return: `&mut RegexBuilder`

```incan
from rust::regex import RegexBuilder as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    mut subject = ApiType.new(factory_argument_0)
    argument_0 = false
    result = subject.case_insensitive(argument_0)
    println("executed:regex@1.12.3::RegexBuilder::case_insensitive")

def main() -> None:
    run()
```

Source digest: `sha256:f07ab789e8fd34a3e9040a1ea371628cc700904349a0e0da021ee66738de798a`

### RegexBuilder.crlf

**Checked, built, and reached** · mutable-receiver · Rust return: `&mut RegexBuilder`

```incan
from rust::regex import RegexBuilder as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    mut subject = ApiType.new(factory_argument_0)
    argument_0 = false
    result = subject.crlf(argument_0)
    println("executed:regex@1.12.3::RegexBuilder::crlf")

def main() -> None:
    run()
```

Source digest: `sha256:00984878013b40ec408a022cef61d737730739258d6c25c6e06d95510098f676`

### Regex.captures → Captures.get_match

**Checked, built, and reached** · returned-view · Rust return: `Match<'h>`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            parent_result = subject.captures(argument_0)
            match parent_result:
                Some(child) =>
                    child_result = child.get_match()
                    println("executed:regex@1.12.3::Regex::captures/Captures::get_match")
                None => println("not reached:regex@1.12.3::Regex::captures/Captures::get_match")
        Err(_) => println("not reached:regex@1.12.3::Regex::captures/Captures::get_match")

def main() -> None:
    run()
```

Source digest: `sha256:159c4b65ff5b460b572f5f6961af3fbe0c69d543cb05d4b938a5330710664779`

### Regex.captures → Captures.iter

**Checked, built, and reached** · returned-view · Rust return: `SubCaptureMatches<'c, 'h>`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            parent_result = subject.captures(argument_0)
            match parent_result:
                Some(child) =>
                    child_result = child.iter()
                    println("executed:regex@1.12.3::Regex::captures/Captures::iter")
                None => println("not reached:regex@1.12.3::Regex::captures/Captures::iter")
        Err(_) => println("not reached:regex@1.12.3::Regex::captures/Captures::iter")

def main() -> None:
    run()
```

Source digest: `sha256:ccb5e3e1c3e9cba0a6cd25f96d627c09003e117a0d027878bdf69dd0bdad48e6`

### Regex.find → Match.as_str

**Checked, built, and reached** · returned-borrowed-view · Rust return: `&'h str`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            parent_result = subject.find(argument_0)
            match parent_result:
                Some(child) =>
                    child_result = child.as_str()
                    println("executed:regex@1.12.3::Regex::find/Match::as_str")
                None => println("not reached:regex@1.12.3::Regex::find/Match::as_str")
        Err(_) => println("not reached:regex@1.12.3::Regex::find/Match::as_str")

def main() -> None:
    run()
```

Source digest: `sha256:fc843ecefeb4e178cc6f93dfa8f032f54f2b41889a10b16ffd852310d1d4e4fa`

### Regex.find_at → Match.as_str

**Native build rejected** · returned-borrowed-view · Rust return: `&'h str`

```incan
from rust::regex import Regex as ApiType

pub def run() -> None:
    factory_argument_0 = ""
    construction = ApiType.new(factory_argument_0)
    match construction:
        Ok(instance) =>
            mut subject = instance
            argument_0 = ""
            argument_1 = 0
            parent_result = subject.find_at(argument_0, argument_1)
            match parent_result:
                Some(child) =>
                    child_result = child.as_str()
                    println("executed:regex@1.12.3::Regex::find_at/Match::as_str")
                None => println("not reached:regex@1.12.3::Regex::find_at/Match::as_str")
        Err(_) => println("not reached:regex@1.12.3::Regex::find_at/Match::as_str")

def main() -> None:
    run()
```

Source digest: `sha256:302a27d31906e46ad83205a24ecaaa672c43ed7b427cfd417bb38924cc83161d`

```text
type error: Type mismatch: expected 'usize', found 'int'
  --> src/main.incn:11:57
     |
  11 |             parent_result = subject.find_at(argument_0, argument_1)
     |                                                         ^^^^^^^^^^

```

## Controls against handwritten or stale inputs

The development controls run the Incan generator itself. The renamed-symbol fixture is intentionally synthetic and is never used as the real package export or as execution evidence.

| Control | Result |
| --- | --- |
| Identical inputs produce byte-identical candidates | Passed |
| Member changed without updating its hash | Passed |
| Source changed with a fresh member hash but a stale Loaf seal | Passed |
| Reject usage/main.incn | Passed |
| Reject producer/inspect_cache.json | Passed |
| Synthetic constructor rename changes generated calls | Passed |
| Reject execution evidence for a different selection | Passed |
| Reject execution evidence for different package inputs | Passed |
| Refuse publication when a derivation control failed | Passed |

## Surfaces not handled by these generation rules

An unhandled entry means this bounded generator lacks a rule or a constructible receiver. It does **not** mean Incan cannot call that API. Trait calls, type/const generic argument synthesis, unit-return methods, callbacks, and unsupported parameter shapes need further work.

| Surface | Reason |
| --- | --- |
| `bytes::RegexSetBuilder` | No constructible receiver under the structural placeholder rules; not a compiler support verdict |
| `regex@1.12.3::bytes::Regex::is_match` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":null,"type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::find` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::find_iter` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::captures` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::captures_iter` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::split` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::splitn` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":"'h","type":{"slice":{"primitive":"u8"}}}} |
| `regex@1.12.3::bytes::Regex::replace` | Type/const generic arguments are not synthesized by these rules |
| `regex@1.12.3::bytes::Regex::replace_all` | Type/const generic arguments are not synthesized by these rules |
| `regex@1.12.3::bytes::Regex::replacen` | Type/const generic arguments are not synthesized by these rules |
| `regex@1.12.3::bytes::Regex::shortest_match` | No typed placeholder rule for {"borrowed_ref":{"is_mutable":false,"lifetime":null,"type":{"slice":{"primitive":"u8"}}}} |

Showing the first 12 of 57 unhandled entries. The complete inventory is retained in `target/call-derivation/derived.json`.

## What the package should export next

1. A compiler-owned Incan import and calling projection for each public identity, including receiver and argument conversions, generics, lifetimes, and availability under the selected features and target.

2. A declaration and documentation inventory bound to the same selected source and configuration, rather than a publication tool reconstructing the inventory through unstable Rustdoc JSON.

3. Optional authored examples with separately identified provenance, plus exact-source compiler and execution attestations. A generated placeholder probe should never masquerade as an authored tutorial.

The experiment demonstrates useful derivation and checks the resulting calls. It does not yet provide those package-publication contracts. Hashes detect changed bytes and stale bindings; they do not authenticate a producer or an arbitrary supplied execution report.

The current primitive placeholder rule also loses native integer width: methods requiring Rust `usize` reject the generated Incan `int` local. These rejected probes are retained above. That is a gap in this generator's numeric conversion policy, not evidence that the methods are unsupported by Incan.

## Provenance

| Input or tool | Identity |
| --- | --- |
| Loaf | `sha256:8ccc4de00404ede39bfed1f1247baaeab2dfae75ead388be728958fd38611e0e` |
| Selected registry leaf | `sha256:0cd0a2eeb93d56039ec700627fe4f470606ca93578d752bda99df037d740871f` |
| Target | `aarch64-apple-darwin` |
| Captured input | `sha256:d09ec1754a00a20e742a03368e14d8eb42bcd57af7e12abcb3edeedf411af7be` |
| Loaf plan | `sha256:00d85500ef3621ac2af4a6e846493d3e4461744b270d30b85089dbbd870b1a60` |
| Source exporter | rustdoc 1.98.0 (88d9e12ae 2026-08-18) |
| Checking compiler | incan 0.6.0-dev.6 |
| Compiler bytes | `sha256:8de48199d3247f598cafd5336b38ba287c597ff55ab4d76f835324e486912cf0` |
| Selection | `sha256:0560c408d8930fb97e3c5ccb2b982465ac2845e562feaa38236007ad963562bb` |
| Execution report | `sha256:9475109c8ce89480de67316b3a7833b162dcb5fb8e8f691b5fc84d1ecbedc0b1` |
| Controls | `sha256:ecdbca702f0b3f8c029d9b8cbfc1ce6d9a524568bf45bbe1303bdd8651d5add4` |

Features: `default, perf, perf-backtrack, perf-cache, perf-dfa, perf-inline, perf-literal, perf-onepass, std, unicode, unicode-age, unicode-bool, unicode-case, unicode-gencat, unicode-perl, unicode-script, unicode-segment`.

The generator and report are authored in Incan. Python scripts capture external producer bytes and run development commands. No new Rust was authored for this spike.

[Previous experiment: handwritten usage with captured evidence](/api/loaf/regex/)
