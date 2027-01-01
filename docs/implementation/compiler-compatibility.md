# Compiler compatibility

Use [dev.17](dev17.md) for the current package. The observations below describe earlier compiler revisions.

## Historical 0.5.1 environment

The executable foundation is built with Incan 0.5.1. The shared user Oven store had an immutable-manifest integrity mismatch before implementation; the development wrapper uses a task-local `INCAN_HOME` instead. It does not change or delete shared cache entries.

## String assignment emission

Minimal reproducer: `tests/repros/string_assignment.incn`. Run `incan build tests/repros/string_assignment.incn`. Checking succeeds but generated Rust assigns an `&str` literal to a `String`, producing E0308. [Incan issue 1986](https://github.com/encero-systems/incan/issues/1986) records the closely related field-assignment emission defect; it is closed and was reported on 0.6 development. The local-variable repro is verified on 0.5.1, so the closed issue is context rather than proof this installed release is fixed.

Pallay uses an explicit Incan `str(...)` conversion at this assignment. This is a non-blocking source workaround, with no new Rust. A new issue has not been published. Remaining ownership-sensitive code uses explicit owned model derives and constructs the atomic result separately from the input. No generated Rust files are edited.

## Key iterator materialization

`tests/repros/sorted_keys.incn` reduces the direct-sort failure. On 0.5.1, `sorted(values.keys())` emits `.sort()` on a Rust key iterator instead of a collected list. Pallay materializes `[str(key) for key in values.keys()]` before sorting. This preserves deterministic ordering and does not edit generated output.

## Cross-package composite defaults

The first independent course compile failed when an omitted `EventBinding.value` default was expanded across the package boundary: the embedded `Expression(kind=ExpressionKind.Literal)` became a tuple-style Rust constructor for a record, producing E0423. The public binding now requires an expression explicitly; `activate(node, transition)` constructs the empty-payload binding inside Pallay. Consumer application semantics remain ordinary Incan. This observation is captured from the actual consumer compile rather than a standalone reduced two-package fixture.

These are verified installed-release constraints. No claim is made that the latest development compiler still has them; moving the project to another compiler requires rerunning the package consumers and normal gate.

## Native 0.6 activity checks

The activity integration has also been checked with a retained local 0.6.0-dev.8 CLI and matching native driver. Seven unchanged activity tests and an exact-source core harness pass. This covers the isolated activity, core and web-lowering profile; it does not establish full-package or regenerated-consumer compatibility. With a prepared compiled Markdown closure, `incan check src/lib.incn` also passes on this probe. The real website consumer then exposed the same nested-default limitation during whole-library codegen; native package and regenerated-consumer acceptance remain pending.

Two reduced native compiler limitations have Incan-only workarounds:

- [Incan issue 2427](https://github.com/encero-systems/incan/issues/2427): nested model defaults before later named arguments can fail native lowering. The six expression helpers explicitly supply their existing pure `Value()` default. The Rustdoc and Incan contract adapters likewise supply the existing pure `returns=ContractType(kind="unit")` default when constructing `ContractDeclaration`. The catalog compiler and contract projection also supply the existing pure `callable=CatalogCallable(name="",identity="",signature="")` default when constructing `CatalogSymbol`. Native consumer compilation advanced past the explicit unit return defaults and exposed this second occurrence. These additions preserve the empty callable and unit return type while keeping both reference adapters in the full facade; full native package acceptance remains pending.
- [Incan issue 2428](https://github.com/encero-systems/incan/issues/2428): native lowering can lose the element type of an inferred empty local list. Four local collections now declare their intended list types.

The retained native CLI provides `check PATH`, `build PATH` and `run PATH`. The older `build --lib --locked` recipe is not supported by that executable. Prepare the matching dependency closure, then start with `incan check src/lib.incn`; verify the supported library-unit build and independent consumer path before claiming package acceptance. Do not substitute a successful isolated profile for that gate.

## Indexed strings passed to borrowed Rust parameters

The retained native 0.6.0-dev.8 compiler accepts a direct `canonical_caseless_match_str(first[index], second[index])` call during checking, but code generation rejects the borrowed list projection with `unsupported Body IR model index or slice projection at root ListRef(Str, 1)`. A reduced native control passes when the two indexed strings are bound to local variables before the same call, including the Unicode case-folding comparison of `Straße` and `STRASSE`.

The publication path checker uses those explicit local bindings. Its bounds check, component comparison, Unicode normalization and case folding are unchanged. This removes one observed code-generation blocker, but the public behavior tests and complete native publication still require verification after integration.

## Path values in native publication tests

The prepared 0.6 standard library declares `Path` as a public `newtype str` without a `__str__` method. Publication tests read its `.0` string payload instead of assuming `str(Path)` is available. A native probe verifies this access for a path and its joined child. All publication assertions and refusal cases remain unchanged; passing the complete test suite is a separate gate.
