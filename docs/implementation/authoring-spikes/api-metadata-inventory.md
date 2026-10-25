# API reference: facts before layout

**Captured:** 24 October 2026. **Scope:** research within the API-reference spikes. This inventory proposes presentation priorities; it does not freeze the reference vocabulary or implement a new renderer.

The goal is to help someone understand what an API does, how to use it, what it changes, and whether it is appropriate for their version. A type listing alone does not answer those questions. The source already carries substantially more information than the first Pallay reference projection displays.

## Inputs and extraction outcomes

Used the prepared `incan 0.6.0-dev.6` binary at `tmp/koheesio-native/incan-demo-toolchain/target/debug/incan`, from compiler revision `5804cb5766552d73cef839c46e51bdd8c0150736`. Its SHA-256 is `8de48199d3247f598cafd5336b38ba287c597ff55ab4d76f835324e486912cf0`. Inspected compiler definitions belong to this same prepared tree. The primary Incan checkout is a different revision and is not the schema authority for these outputs.

Command shape, run from the Pallay checkout:

```bash
env -u INCAN_STDLIB "$PREPARED_INCAN" tools metadata api "$SOURCE" --format json
```

| Real source | Outcome | Useful coverage |
| --- | --- | --- |
| Pallay `src/weave/contracts.incn` | Checked schema-2 JSON | Models, enums, functions, field defaults, static methods, recursive types; also two imported local modules |
| Prepared stdlib `loaves/stdlib/system/src/fs/file.incn` | Checked schema-2 JSON | Classes, trait adoption, methods, receiver requirements, rich parameter/return documentation, I/O error types |
| Prepared stdlib `loaves/stdlib/data/src/json.incn` | Checked schema-2 JSON | Newtype, enums, model, functions, constructors, queries, mutation methods and typed errors |
| Pallay `src/markdown/site.incn` | No metadata | Extraction fails on an imported Rust-interoperability result type in `markdown/compiler.incn:84`; this is not a successful inventory of `load_docs` |
| IncQL `src/functions/strings/lower.incn` | No metadata | This compiler refuses that checkout's `incan.toml` manifest format; inspected its lifecycle records as source only |

Exact JSON, stderr, commands, exit statuses, entry-source hashes, compiler identity and a count summary are under the ignored `target/api-inventory/2026-10-24/` directory. `manifest.json` records the capture. Entry sources were unchanged across their extraction calls, and the compiler binary was unchanged at the end. This is not a whole-dependency-tree immutability claim. No source package, compiler or manifest was changed to make extraction succeed. No test suite or build was run for this inventory.

Declaration arrays include imported aliases and deliberately public underscore-prefixed helpers. Their counts are not a count of recommended user-facing catalog entries. Public namespace membership, canonical identities and deliberate documentation policy need separate treatment.

## What the real samples establish

| Example | Checked facts | Documentation implication |
| --- | --- | --- |
| Pallay `Value` | Four fields, defaults, three static constructors; constructors return `SelfType` | Show a compact field schema and a separate construction section; resolve `Self` in its containing type |
| Pallay `Expression` | Five fields, recursive arguments, required `kind`, default presence and most default expressions | Distinguish required fields, optional construction arguments and unavailable default expressions |
| `File` | Six public fields, 11 methods, `BinaryReader` adoption, parameter and return prose | A useful class page needs method summaries, detailed methods and behavior notes, alongside its fields |
| `OpenOptions` | Six boolean defaults, seven methods; six methods require a mutable receiver | Make the builder usage and receiver requirement apparent at the point of use |
| `JsonValue` | 64 methods, static constructors, immutable and mutable receivers, `Option` and `Result` returns | A flat sequence of full method descriptions will be hard to scan; a method index and focused detail are needed |
| `JsonError` | Two fields, four methods, error-category enum | Link the error type to useful inspection methods rather than only printing its type name |

These three entry modules contain 59 fields. None has a populated exported field `description` in this capture. The schema supports field descriptions, but these samples do not establish a rich authored field-description example. Do not invent descriptions from field names or treat missing prose as an exporter failure without investigating the source convention.

The subsequent [rich reference example](rich-reference-example.md) fills that sampling gap with the real `std.logging.LogRecord`: all 12 fields export descriptions and aliases, alongside defaults, linked types and three methods. It also captures the checked feature registry rather than only inspecting its source. The combined visual study uses those records; related capability metadata remains explicitly distinct from direct declaration annotations.

There are 27 fields with defaults in the entry modules, with 26 projected expressions. `Expression.value` has `has_default=true` but no exported expression; source says `Value()`. The documentation can truthfully say a default exists, but the checked JSON alone cannot display that expression. Empty lists, dictionaries, strings, booleans, integers and the `ValueKind.Empty` constant reference are present for other fields. Preserve the difference between absent, explicit `None`, unsupported and known values.

## Borrowing, mutation and effects are distinct

The prepared schema has method receivers (`Immutable` / `Mutable`), parameter `is_mut`, reference types (`Ref`) and mutable function-type parameters (`MutParam`). These facts can support useful annotations, but they are not a complete ownership/effect report.

The actual samples show:

- `JsonValue.set` and `OpenOptions.read` have `Mutable` receivers: show that they require `mut self`.
- `File.read` has an `Immutable` receiver, while its documentation and implementation describe advancing a handle cursor. An immutable receiver does not establish purity or absence of external effects.
- `File.write(data: str)` and `JsonValue.get(key: str)` export `Named(str)`. These records do not establish a `Borrowed[str]` parameter contract.
- No `Ref`, `MutParam` or true parameter `is_mut` occurs in these three extracted samples. Support in the schema is not evidence that these particular APIs use it.

There is also a lossy boundary in the inspected producer: `library_manifest/type_refs.rs` maps both checked `Ref` and `RefMut` to exported `TypeRef::Ref`. That reference alone cannot distinguish shared from mutable borrowing. `ParamExport.is_mut` is a separate capability flag with documented exclusions, not a universal ownership classifier.

Keep source type spelling, checked type, receiver/parameter capability, and any future ownership facts separate. `Borrowed[str]` remains a possible documentation notation where evidence supports it, not proposed Incan syntax. Missing ownership evidence should not silently become an `Owned` label. Full move/clone/borrow behavior remains an extraction gap to investigate with the compiler owner.

## Typed registry descriptors: the intended mechanism

**Correction after maintainer clarification:** the intended metadata mechanism is Incan's `std.registry` and declaration descriptors, not the IncQL decorator convention investigated below. The supplied example is `incan/loaves/compiler/incan_driver/src/replacement_compatibility/migration_baselines/v0.5.0/capabilities.incn`. It is a migration baseline, not the current live catalog. The inspected primary checkout's current catalog is `loaves/stdlib/core/src/features.incn`.

The baseline defines `CapabilityDescriptor` with `@derive(Descriptor)` and records typed entries in a `Registry[CapabilityId, CapabilityDescriptor]`. Its fields include `since`, `stability`, `summary`, `activation`, `rfc`, `canonical_forms`, `prefer_over` and document references. It attaches entries to `RegistrySubject.current_unit()` through `capabilities.entry(...)`. This particular record has no deprecation field; the domain-owned descriptor vocabulary can define that separately.

The accompanying current source and reference documentation establish the declaration form:

```incan
@describe(registry, key, descriptor)
```

It supports functions and concrete methods while preserving their callable type and runtime behavior. The compiler records the association independently of ordinary decorator application. Explicit static entries cover compilation units and packages. Descriptor models opt into structural snapshots; supported nested descriptor models, options, immutable collections, newtypes, enum identities and structural constants retain checked values. Dynamic calls and other nonstructural data are refused. This provides a stronger input than preserving an arbitrary decorator's unevaluated call syntax.

The documented tooling entry point is `incan inspect registry IDENTITY --project PATH --format json`. Its checked entries contain registry identity, subject identity/kind, descriptor, key, source anchors and provenance. `loaded_entries()` is only the process-local view and must not be used as complete documentation discovery. These statements are verified against the primary checkout's registry source, checked-metadata structs and reference documentation; no matching registry CLI capture was run in this follow-up, and they do not establish compatibility with the older prepared compiler used for the earlier JSON captures.

**Revised Pallay direction:** consume checked API facts for declarations/signatures and checked registry descriptors for associated domain metadata. Resolve the association using compiler-owned subject identities and anchors, with package identity retained. Recognize identified descriptor contracts for specialized availability/deprecation presentation, and preserve arbitrary typed descriptor fields for inspection or extensible rendering. Do not require one fixed universal descriptor model, infer meaning from a field name alone, or execute the documented package to discover metadata. The exact cross-projection identity join still needs an executable spike.

Primary references: `loaves/stdlib/core/src/registry.incn`, `loaves/compiler/incan_frontend/src/registry_metadata.rs`, and `workspaces/docs-site/docs/language/reference/stdlib/registry.md` in the primary Incan checkout. These are separate from the earlier prepared compiler revision.

## Earlier IncQL decorator investigation

The following remains evidence for the initially investigated custom-decorator path. It is not the intended registry-descriptor integration and should not drive the main design.

The actual IncQL `lower` source attaches:

```incan
@register_function(deterministic_spec(
    function_class=FunctionClass.Scalar,
    lifecycle=FunctionLifecycle(since=v0_1, changed=[], deprecated=None),
    null_behavior=FunctionNullBehavior.DependsOnInputs,
    substrait=extension_mapping("lower", LOWER_FUNCTION_ANCHOR),
))
```

Its registry defines:

| Record | Authored fields |
| --- | --- |
| `FunctionVersion` | `major`, `minor` |
| `FunctionChange` | `version`, `note` |
| `FunctionDeprecation` | `since`, `note`, `replacement` |
| `FunctionLifecycle` | `since`, `changed`, optional `deprecated` |

`v0_1` is authored as `FunctionVersion(major=0, minor=1)`. This is a real source example, not a successful checked extraction of this IncQL checkout. The sampled function explicitly has no deprecation record; it is not an example of a deprecated production API.

To check the exporter independently of the manifest mismatch, extracted the existing source fixture from the prepared compiler's `checked_api_metadata_projects_decorated_callable_context_issue694` case and ran the metadata CLI on it unchanged. Its JSON preserves:

- The decorator path, spelling, argument structure and decorated callable signature.
- A nested `deterministic_spec(...)` call and nested `FunctionLifecycle(...)` call.
- Named `since` with literal `"v0.3"`, an explicitly empty `changed` list, and explicit `deprecated=None`.
- A nested extension-mapping call and a safely resolved string constant.

This is reduced-fixture evidence, not a substitute claim that the actual IncQL package extracts successfully. The fixture and output are included with the capture.

The compiler's generic vocabulary supports literals, constant references, symbol references, lists, dictionaries, nested calls, type arguments and explicit unsupported expressions. Metadata extraction does not execute arbitrary decorator factories. A structured constructor call is not the same thing as its evaluated result; a nominal version constant may remain a reference.

### Lifecycle presentation, revised to use recognized descriptors

Use checked registry descriptors as the intended structured input, with Incan-authored adapters for recognized, identified metadata contracts mapping supported records into documentation concepts such as availability, versioned changes, deprecation reason and replacement. Keep arbitrary decorator payloads inspectable as supplementary evidence. Do not infer lifecycle semantics by matching any field named `since`, or execute a decorator to discover them.

For recognized records with sufficient evidence:

- Put **Since …** near the declaration identity/signature.
- Put **Deprecated since …**, the reason and replacement before the usage details; link the replacement only after resolving its identity.
- Present versioned changes as a compact chronological section.
- Keep unrelated decorator details in inspection rather than turning every argument into a badge.

An absent annotation, unsupported expression, unresolved reference and explicit `deprecated=None` are different states. Absence must not manufacture a “stable” guarantee. Preserve authored major/minor version granularity rather than inventing a patch component.

## Presentation priorities

The proposed order follows the reader's decisions. It is a content hierarchy, not a settled page layout.

| Reader question | Primary content | Secondary / inspectable detail |
| --- | --- | --- |
| What is this for? | Description, declaration kind and public import path | Canonical identity and aliases |
| How do I use it? | Signature, construction pattern, required/defaulted inputs | Generic constraints and expanded nested types |
| What do these inputs mean? | Type, parameter/field prose, actual known defaults | Exact retained default expression and unavailable-data explanation |
| What do I get back? | Result type and meaning; distinguish `Option` and `Result` | Links to error types and their documented categories |
| What does it change? | Established mutable receiver/parameter requirements and authored effects | Borrowing/ownership evidence with its scope and limitations |
| Can I use it in this version? | Recognized since/deprecation/replacement information | Change history and exact decorator payload |
| How does it behave in practice? | Examples, expected results and meaningful edge cases | Example validation status; do not imply examples have been executed |
| Where is the evidence? | A compact source/metadata inspection affordance | Producer version, source identity, byte spans and hashes |

Models/classes should get a readable field schema, construction information and method overview before detailed members. Functions/methods should get a readable call contract and input/output explanation. They need shared visual grammar without forcing both into an identical template. Optional/defaulted input is distinct from an `Option[T]` type: a required field can accept `None` without being omittable.

Use labeled text as well as color for deprecation, mutability and other states. Do not make these facts discoverable only through hover. Source offsets and hashes belong in inspection, rather than repeated high in every declaration.

## What to learn from PySpark

The current [`DataFrame.join` reference](https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.join.html) pairs the signature with parameter meaning, version notices, output type and worked examples. Its examples also cover ambiguity and remedies, and explain how two ways of specifying a join affect output columns. That combination teaches behavior rather than only listing types.

For Pallay, retain that focus on decisions and outcomes. A type name does not explain units, allowed values, omission behavior, cursor movement or version compatibility. Those require authored descriptions or explicit structured contracts. The compiler can establish that documentation matches declaration names/types; it does not prove every prose claim or effect. PySpark's page was inspected as content structure, not subjected to a visual or accessibility audit here.

## Decision and next experiment

**Keep:** compiler-owned facts, rich authored explanations, lifecycle payload preservation and inspectable provenance.

**Revise:** the first renderer's flat declaration sequence, thin member details, default-presence-only output and prominent repeated source offsets. Its current typed adapter deliberately rejects methods, decorators and additional declaration shapes; retaining raw JSON does not mean those facts are already presented.

**Next:** capture a real checked registry descriptor with a matching compiler and establish its identity join to checked API declarations. Use `Value`/`Expression`, `File`/`OpenOptions`, and a focused `JsonValue` method pair as the real model/class/function presentation comparisons. Lifecycle presentation should follow recognized checked descriptors; the reduced IncQL decorator extraction is supplementary evidence only. Compare whether a reader can find construction, one field, one method, a failure outcome and lifecycle guidance without expanding everything. Borrowing presentation must preserve the evidence limitations above. No compiler fix, package migration, new API-doc vocabulary or replacement UI is claimed by this inventory.
