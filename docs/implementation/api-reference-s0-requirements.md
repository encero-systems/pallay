# S0: package API reference requirements

**Status:** proposed joint requirements for [incan.pub issue 5][registry-issue]. This is a consumer requirements and acceptance document, not an adopted RFC, frozen wire schema, or implementation claim. Requirement identifiers below describe the proposed contract. Logical field names are review vocabulary, not existing public APIs.

## Desired result

A reader should be able to select a published package and compilation configuration and answer: what does this API do, how do I import and call it from Incan, what do its inputs and outputs mean, what can I read or change, and what restrictions apply? The same package data should support a documentation website, editor, CLI, and assistant without each consumer reconstructing language semantics.

The reference should preserve the rich surface already explored in Pallay: grouped module indexes; complete function descriptions; individually documented parameters; model/class fields with aliases and defaults; method summaries and details; borrowing and lifecycle information; examples; and links to source and guides. A successful calling probe alone does not supply this information.

S0 is complete when the compiler, incan.pub, and Pallay owners agree on the information boundaries and fixture outcomes below. Implementing a generator before that agreement is not a substitute for settling the contract.

## 1. Ownership and publication

| Owner | Required responsibility | Boundary |
| --- | --- | --- |
| Incan compiler | Declaration extraction, checked identities and types, public exposure, calling permissions and conversions, receiver adjustments and borrow relationships | A renderer or registry generator does not independently infer these language facts |
| incan.pub | Incan-authored generation workflow, admission, identities, evidence storage, index/catalog projection, publication and selection | Admission verifies the bound artifact and its producer; an asserted success flag is insufficient |
| Pallay | Required information shape, faithful interpretation, reference navigation and presentation, consumer fixtures | Appearance and notation do not change callable authority or manufacture missing facts |
| Documentation author/site | Editorial entry points, guide associations, supplemental explanations and examples | Editorial material is distinguished from compiler facts and carries its own origin |

**R01 — Package contract.** Reference metadata is a first-class declared part of a package publication. For an already adopted Loaf, the existing source archive and digest stay unchanged; a reference publication is bound to that digest through the registry record. A future owner-published Loaf may include declared reference members when it is sealed. Neither form permits editing an existing immutable artifact.

**R02 — Separate sections.** Declaration/documentation inventory and the Incan calling projection are independently versioned and content-addressed. Their manifest names their exact pairing and binding. Probe source, suites, check reports, and execution results are separate verification evidence, not members of the reference payload. Authored examples remain documentation content; their execution evidence is separate.

**R03 — Shared meaning across languages.** Definition language, public exposure, and consuming-language perspective are separate facts. Rust-defined and Incan-defined APIs coexist in one inventory. Each supported calling perspective carries its own compiler-authorized projection. A Rust calling form for an Incan function is not obtained by reversing a type-name substitution.

**R04 — Single generation path.** All consumers read the same admitted reference. Normal rendering, searching, and index replay do not run an LLM, compile examples, inspect source, or invoke Rustdoc. Expensive extraction and verification happen in publication preparation and are reusable by identity.

## 2. Binding, identities, and selection

**R05 — Exact compilation binding.** Each inventory identifies the source Loaf digest, Rust toolchain, target, profile, and complete sorted feature set. Provenance also names the selected native unit and dependency closure by Oven identity. The calling projection additionally identifies the compiler and calling-contract version. A display title such as “0.6” is not a sufficient producer identity.

The following identities remain distinct: package source; compilation binding; extraction driver/toolchain; extractor and inventory schema; compiler calling contract and projection schema; generator/policy/suite; and each check's compiler and execution environment. Updating the renderer does not silently regenerate or upgrade any of them.

**R06 — Declaration identity.** A compiler-owned declaration identity is separate from its short name, source position, display signature, content digest, and exposed import paths. Facades and renamed reexports can expose the same declaration. Two declarations with the same short name remain distinct. Snapshot-local Rustdoc item numbers are not persistent declaration identities. Cross-version continuity requires an explicit mapping or producer guarantee; matching names are insufficient.

**R07 — Explicit selection.** The consumer selects a reference generation and exact applicable configuration. A default view or “latest” summary is deterministic within a declared selection key, with history retained. A projection/check from another binding is never silently attached because its package name and version match. Where no matching reference is available, the view says so.

**R08 — Documentation configurations.** Proposed default: the executable inventory describes the actual selected compiled API. Additional `cfg(doc)` or docs-only-feature surfaces may be retained only in a separately identified documentation scope, with their relation to the executable binding and lack of calling authority explicit. They never enlarge the advertised executable API. The compiler and registry owners must agree on this policy before S1 production claims.

## 3. Knowledge, absence, and completeness

**R09 — Typed knowledge states.** The final schema needs explicit equivalents of these states, with reasons and origin where relevant. An empty string or JSON `null` cannot encode all of them.

| State | Meaning | Example display consequence |
| --- | --- | --- |
| Known value | The producer supplies the fact | Show the exact known default or description |
| Explicit none | The recognized source contract explicitly records no value | A documented `None` default is shown as `None` |
| Absent in source | An exhaustive applicable extraction confirms no annotation/value was authored | “No description provided”; never an invented description |
| Not exported / unknown | The producer cannot establish the fact | “Default exists; expression unavailable,” rather than `None` |
| Unsupported | A known construct exceeds this producer/contract's support | Explain the specific unsupported construct |
| Not applicable | The concept does not apply | A free function has no receiver requirement |

A missing field in a legacy payload does not automatically establish absence in source. Missing ownership information is not evidence of ownership. Missing lifecycle annotations are not evidence of stability.

**R10 — Coverage per scope and dimension.** Describe the selected package/module/declaration scope, whether enumeration is exhaustive for that scope, and completeness of documentation, types, calling projection, dependencies, and source provenance. An intentionally bounded inventory can be complete for its selected surface while remaining partial for the package. Unknown counts stay unknown. Omitted declarations and unsupported kinds are accounted for rather than quietly disappearing from package totals.

**R11 — Safe partial presentation.** A declared, admissible partial inventory can show known facts with an explicit coverage explanation. Missing calling authority disables claims and copyable executable instructions for that operation; it does not prove the API is unsupported. Digest, schema, binding, or trust failures reject the affected artifact rather than displaying its facts as verified. A live consumer may retain its previous valid generation and report the update failure.

## 4. Declaration inventory and rich documentation

The inventory supplies structured information. A formatted signature alone is insufficient for grouping, filtering, parameter rows, type navigation, or faithful language projection.

| Requirement | Information needed |
| --- | --- |
| R12 — Package/module | Package and module identity; description; canonical declarations and public namespaces; aliases/reexports; declaration kinds; availability and coverage; resolvable source and related-type identities |
| R13 — Callable | Canonical identity; name and kind; receiver; ordered parameters; exact parameter binding rules; return type; type/lifetime/const parameters; constraints; async/unsafe/ABI facts; description and documented behavior |
| R14 — Parameter | Stable member identity; source name; callable label if different; positional/keyword/variadic rules where applicable; structured type; description; required/default status; known default expression; passing/borrow/mutation facts |
| R15 — Model/class/record | Description; fields; construction capabilities; methods; applicable trait/base relationships; generic parameters and constraints; visibility and availability of each operation |
| R16 — Field | Stable member identity; source field name; separately identified serialization alias and constructor label if any; type; description; known default; read/write access; construction relevance; source/lifecycle origin |
| R17 — Other declarations | Enums with variant identities and payloads; newtypes with underlying type; aliases with targets; traits and callable relationships; constants where supported. Unsupported kinds remain explicit coverage items |
| R18 — Types | Structured nominal identities, applications, exact numeric widths/signs, references, mutable references, explicit lifetimes and relations, tuples, slices, callable types, and other supported compound forms. Recursive/shared types use resolvable references rather than an infinitely expanded tree |

**R19 — Default fidelity.** Required construction input, default presence, and known default value are distinct. Preserve `false`, `0`, empty strings/containers, explicit `None`, symbolic defaults, and unexported expressions. A field's serialization alias does not automatically become a legal keyword argument. An optional type does not by itself establish a default.

**R20 — Documentation structure.** Preserve original docstring content or a source-bound reference to it, plus identified structured sections and parser/format provenance. Keep descriptions, parameter prose, returns, errors, notes, warnings, and authored examples. Google-style, NumPy-style, and Markdown example headings must not be folded into the final parameter description. Unrecognized sections retain their content and order. Markdown links, code fences, and declared formatting survive extraction.

Parsed documentation is authored information, not proof of purity, safety, error behavior, or runtime success. Rendering uses the consumer's safe content policy; metadata does not authorize executable markup.

**R21 — Recognized lifecycle metadata.** Support since, changes, stability, deprecation reason/version, replacement identity, and relevant feature/availability information when exported through an identified recognized descriptor contract. Preserve the author's version granularity. A capability descriptor attached to a feature is not automatically a declaration-level annotation. Arbitrary decorator payloads may be retained for inspection without executing them or assigning semantics from familiar field names.

**R22 — Source provenance.** Each declaration/member/doc section can identify its defining source, source digest, and available span. State whether a span is bytes, characters, or lines and whether it is exact or unavailable. Definition, public exposure, and generated calling-form locations remain separate. Consumers do not turn byte offsets into line numbers without the matching source. Source links never open generated Rust as though it were the authored Incan definition.

## 5. Compiler-owned calling projection

**R23 — Import and invocation authority.** The compiler export identifies legal public import paths and aliases, invocation form, associated versus instance calls, receiver requirements, constructor/factory operations, argument binding and specialization, checked conversions, and the result shape. It identifies the declaration or operation to which each permission applies. Registry templates cannot reconstruct these permissions from Rust signature spelling.

**R24 — Numeric boundaries.** Retain exact primitive types and the accepted literal/conversion form. In particular, a Rust `usize` parameter does not become an unannotated Incan `int` local. Shared rules cover integer sign/width, pointer-sized types, and floating widths. No implicit unchecked cast is introduced to make a generated probe pass.

**R25 — Ownership and borrowing.** Record shared/exclusive/consuming receiver behavior, parameter passing, result ownership or borrowing, and the relationships to input/receiver lifetimes needed to explain and validate use. Immutable receiver, binding mutability, borrow mutability, and external side effects are distinct. Do not infer purity from `&self` or infer a full ownership contract from a parameter's `is_mut` flag. If the producer collapsed `Ref` and `RefMut`, the lost distinction remains unknown rather than reconstructed by the renderer.

`Borrowed[Str]` may be a documentation notation backed by these facts; it is not asserted to be valid Incan source. Copyable programs require the actual compiler-approved syntax. Rust-like presentation of an Incan type is not evidence of a callable Rust ABI.

**R26 — Field access versus construction.** Represent field read permission, write permission, and containing-type construction/layout authority independently. A public readable field can remain usable when private fields prevent a struct literal or full layout construction. Missing construction authority cannot erase otherwise admitted field-read metadata. Missing read authority cannot be upgraded by observing that a field is spelled `pub` in a comparator. [Incan issue 2424][field-issue] supplies the real motivating case.

**R27 — Reachable restricted metadata.** Public APIs may require supporting metadata for types in private modules, including `Deref::Target`, associated types, generic specialization, and returned values. Preserve compiler-selected method lookup/receiver adjustments and the necessary metadata closure without exposing those private paths as importable public declarations. Public listing, source-nameability, legal lookup, field readability, and layout authority are separate capabilities. [Incan issue 2425][deref-issue] supplies the motivating case.

**R28 — Separate projection from probe generation.** The calling projection declares checked forms and constraints. A deterministic generator can instantiate supported forms under an identified placeholder policy, but generated values do not become package semantics. Inability to synthesize a receiver/value is a generator limitation, not a compiler support verdict. A display-only signature, permitted call form, checked generated program, and executed example remain distinct records and UI states.

## 6. Authored examples, guides, and verification evidence

**R29 — Example origin.** Every example is distinguishable as source-authored, documentation-site-authored, or generated probe, with exact source/digest and language. Source-authored examples belong to the declaration/documentation section. Generated placeholder probes are stored with their suite as verification evidence. An optional LLM-assisted drafting workflow does not enter the deterministic publication or rendering path.

**R30 — Checks are specific.** Evidence identifies the reference and projection digests, suite/policy/generator identities, exact generated source, compiler and environment, and each actual stage result. Separate not requested, unsupported, queued, checked/compiled successfully, rejected, infrastructure failure, timeout, runtime failure, not reached, and reached states where those stages apply. A deliberately unrun probe is neither success nor failure.

Compilation success is not execution success. A marker after a call proves that execution passed that call, not that its returned value satisfies a useful assertion. An example's expected result is an authored claim until corresponding assertions are checked under identified execution evidence. A failed assertion or error-returning test must fail the harness; the harness identity and failure behavior need their own regression fixture.

**R31 — Evidence authority.** Bind checks to the exact inventory, projection, source, configuration, and suite. Keep earlier results when a producer or suite changes. Consumers distinguish registry-admitted evidence from a local or arbitrary supplied report. A self-reported `passed` or a matching checksum alone does not authenticate a producer or establish that execution occurred. Runtime checks are restricted to approved fixtures; admission does not execute arbitrary submitted programs.

**R32 — Editorial relationships.** Support guides and task entry points associated by explicit declaration/module identities, including associations authored in site configuration. Identify editorial ownership and version separately from compiler facts. Resolve replacements and type links by identity, not by guessed URLs or short-name matches. A missing optional guide can produce a useful diagnostic without erasing an otherwise valid declaration; unresolved required internal declaration references are contract errors.

## 7. Consumer and storage requirements

**R33 — Renderer-independent data.** A consumer can produce module grouping, kind/text/member filters, parameter rows, fields, method lists, details, source inspection, and language perspectives from the artifact. No schema field depends on Pallay CSS, a particular dock layout, HTML fragments, or a website route. Site routes and editorial ordering are consumer projections of the declared identities.

**R34 — Useful indexes and bounded loading.** Supply enough package/module summary data to list and filter declarations without downloading all detail/source/evidence bytes. Details can be fetched by declared digest and identity. Supporting private metadata is not a public search category. Offline use is possible when the declared artifact closure is present; missing remote members remain explicit rather than triggering source reconstruction.

**R35 — Determinism.** Fixed inputs and producer/policy versions produce canonical bytes and stable declaration/selection ordering. Independent runs vary source/work directories and input enumeration order. Canonicalization sorts set-like data such as features and exposed paths while preserving meaningful order such as parameters, tuple fields, and documentation sections. Hashes and output identities exclude ambient checkout paths, timestamps, and machine state unless those are explicitly part of the binding. Producer changes produce new generations rather than overwrite old ones.

**R36 — Cost and integrity.** Cache extraction, projection, and checks independently under their exact identities. Unchanged index builds and page requests reuse admitted output. Measure canonical and compressed inventory, projection, and evidence sizes for regex and an Oxc surface across representative bindings; record time and bytes per stage without inventing a performance target from the current spike. Storage format and OCI placement belong to incan.pub. Identical payload bytes may be shared while their distinct binding relationships remain intact.

**R37 — Compatibility.** Required schema versions, capabilities, and required versus optional members are explicit. Unsupported required semantics fail closed with a useful diagnostic. Unknown additive extensions are preserved or ignored only under a documented compatibility rule; they do not silently become badges, permissions, or defaults. Dangling identities, incompatible paired sections, conflicting duplicates, altered bytes, or cross-binding substitutions are rejected. A consumer does not need to parse an arbitrary producer's private cache format.

## 8. Current implementation is evidence, not the final schema

| Existing boundary | Reusable lesson | Gap for the proposed contract |
| --- | --- | --- |
| `ReferencePackage` and package adapter | Canonical declarations versus exposed names, same-name separation, source binding | No registry admission contract or full availability/coverage model |
| `ContractType` and `ReferenceContract` | Structural types, nominal identity, explicit lifetimes, source-language provenance | Experimental string kind tags, selected-surface scope, incomplete callable/field authority |
| Rich `ReferenceCatalog` | Parameter/field descriptions, aliases, default-presence distinctions, receiver requirements, module filters | Several display strings and empty defaults lose states needed by a publication contract |
| Incan record adapter | It deliberately refuses to invent a function ABI | The actual shared calling export is still required |
| Rustdoc and generated-call experiments | Bounded derivation, exact-source checks, renaming and tamper controls | `RUSTC_BOOTSTRAP` Rustdoc is inadmissible production input; placeholder rules are not compiler authority |
| Source-based metadata captures | Rich `std.logging.LogRecord` fields and real function docs establish the desired presentation | A compiler-owned ABI producer must carry that richness before replacing these captures |

The intended production input is the compiler-owned extractor shared with checking, including complete per-unit ABI metadata where it is bound and appropriate. A complete compiler-owned cache is not equivalent to a demand-driven partial inspection cache. The present spike's blanket cache exclusion is not the final production policy.

The current requirements do not authorize moving language semantics into Pallay, freezing its spike records as the shared wire schema, or treating old dev.6 evidence as dev.8 verification. The following fixture matrix defines the S0/S1 proof obligations.

## 9. Fixture matrix and stage gates

| Fixture | Required distinction or boundary | Expected outcome |
| --- | --- | --- |
| F01 Public exports | Root alias, facade alias, defining namespace, and two equal short names | One canonical declaration per identity; all legal public spellings retained; distinct names do not collide |
| F02 Rich fields | Real logging record or equivalent source fixture with descriptions, aliases, defaults and methods | Field-level richness reaches the consumer without name-based prose synthesis |
| F03 Default states | Required, explicit `None`, `false`, `0`, empty value, symbolic default, unexported expression | Seven semantically distinct outcomes; unknown is not rendered as a value |
| F04 Complete function docs | Parameter prose, return meaning, error/notes sections and Google/NumPy/Markdown example headings | Parameter rows are readable; example sections and code remain separate and exact |
| F05 Borrowed result | Shared borrow, mutable borrow, owned result, receiver/input-tied and static lifetimes | Distinctions survive both language views; unknown producer facts remain unknown |
| F06 Receiver and effects | Shared, exclusive and consuming receiver; shared receiver with documented I/O effects | Mutation requirements and effects are independently represented |
| F07 Numeric shapes | Integer signs/widths, `usize`, `isize`, `f32` and `f64` | Typed calling forms preserve the boundary; no blanket `int` or unchecked cast |
| F08 Construction authority | Readable public field beside private fields, including lifetime-bearing result | Read operation can be admitted independently of aggregate construction; track issue 2424 |
| F09 Restricted lookup | Public wrapper reaching a private `Deref`/`DerefMut` target, with generic arguments | Legal methods remain usable; direct private imports and illegal mutation remain refused; track issue 2425 |
| F10 Construction paths | Fallible factory, builder, no default constructor, and unsynthesizable required input | Real checked operations are preserved; probe synthesis limits are reported separately |
| F11 Generics and variants | Generic function/model, trait bound, associated type, tuple/named variant and recursive type | Structured constraints/arguments survive, or a precise scoped coverage gap is retained |
| F12 Lifecycle origins | Per-declaration since/deprecation/change, explicitly no deprecation, feature-only descriptor, unknown decorator | Recognized semantics and origins survive without promoting feature metadata to every member |
| F13 Configurations | Two feature/target/profile bindings and a docs-only declaration | Correct configuration selected; another binding's declaration/projection is not substituted |
| F14 Partial inventory | Bounded complete surface, known omitted item, unexported property, unsupported kind and unknown count | Honest coverage and useful partial rendering; no fabricated complete-package count |
| F15 Mixed languages | Incan and Rust definitions, including a perspective without an available calling export | Shared identity/prose preserved; unavailable calling perspective stays unavailable |
| F16 Check outcomes | Checked-only, compiled-only, runtime success/failure, not run, timeout, not reached and infrastructure failure | Distinct stage outcomes; compile-only never receives an execution badge |
| F17 Failed assertion | Deliberately failing native assertion/error-returning test under the chosen harness | Non-success outcome and publication evidence; no false-green test result |
| F18 Tampering/binding | Changed source/member bytes, substituted projection, stale suite, wrong compiler/configuration, untrusted report | Rejected or explicitly untrusted; previous admitted generation remains intact |
| F19 Regeneration | Independent runs with reordered map/set inputs, renamed directories, changed symbol and semantic parameter order | Identical fixed-input canonical bytes; genuine symbol/order changes affect the appropriate output |
| F20 Publication history | Identical submission, conflicting bytes, schema/producer upgrade and earlier failed check | No-op, refusal, new generation, and preserved history respectively |
| F21 Consumer fidelity | Module grouping, complete parameter/field inspection, source links and language switching | Different views consume the same facts; layout/theme changes do not alter authority or identities |
| F22 Storage/scale | Bounded regex plus Oxc inventory/projection/evidence and multiple bindings | Sizes, generation/check cost and cache reuse recorded independently; index entries remain compact |
| F23 Editorial links | Source example, supplemental site example, generated probe, guide and replacement link | Origin and verification status remain visible; optional editorial material does not change compiler facts |
| F24 Unknown schema/closure | Unsupported required extension, dangling type identity and missing fetched member | Explicit rejection/missing-data result; no silent reinterpretation or source fallback |

These are fixture specifications, not implemented or passing tests. Existing examples and evidence are precedents, not substitutes for the jointly agreed fixtures on the pinned dev.8 tuple. Negative calling fixtures need checker rejection and positive native builds; rendered text snapshots alone cannot establish language authority. Consumer fixtures also exercise keyboard-accessible member selection and exact code text without prescribing one visual theme.

### S0 exit requirements

- The three owners agree on R01–R37 and the fixture outcomes, recording changes and unresolved decisions.
- The shared logical schema expresses the distinctions above; required/optional fields and compatibility behavior are reviewed before serialization is fixed.
- Existing compiler/ABI exports are mapped to each required fact with available, lost, missing, unsupported, and not-yet-audited states. Source inspection alone is not marked as exported evidence.
- The real field-read/restricted-lookup cases, exact numeric types, and rich documentation are included from the start, rather than deferred until after a flat signature-only artifact is published.
- Source-archive immutability, independent section identities, generation history, producer admissibility, and external evidence binding are agreed with incan.pub.
- Representative storage and cost measurements are recorded with their exact inputs and scope.

### S1 handoff

Pin the matched dev.8 compiler/toolchain/SDK tuple by content digests. Move the Incan generator workflow into incan.pub; consume compiler-owned facts for the bounded regex/Oxc surfaces and keep Rustdoc only as a labeled comparator. Feed the same logical data into Pallay's existing rich catalog and check F01–F24 where their declared S1 surface applies. Preserve explicit gaps and do not relabel the historical dev.6 runs. S2 admission waits for the admissible producer and reproducibility gates, rather than making the first artifact look complete for presentation purposes.

## 10. Decisions still requiring joint agreement

| Decision | Proposed direction | Required agreement |
| --- | --- | --- |
| Semantic identity across producer upgrades | Compiler-owned logical identity with explicit generation binding; no inferred cross-version continuity | Compiler and registry |
| Missing-value vocabulary | Tagged states equivalent to R09, with orthogonal coverage and authority | All three owners |
| Inventory-only admission | Permit useful clearly scoped inventory only if the registry can explicitly represent unavailable calling projection; never imply callable coverage | Registry and compiler, with consumer fixture |
| `cfg(doc)`/docs-only features | Separate labeled scope; never borrow executable authority from another binding | Compiler and registry |
| Restricted dependency closure | Retain internal supporting identities and legal selected operations without public import exposure | Compiler; Pallay verifies presentation |
| Wire format, chunking, OCI layout and size limits | Decide from measured regex/Oxc artifacts; consumers depend on declared digests and schemas | Registry, reviewed by compiler and Pallay |
| Admissible evidence and latest summaries | Registry admission/trust policy plus deterministic per-key history; runtime opt-in | Registry and compiler |
| Lifecycle/doc parser contracts | Identified descriptors and parser versions; original content retained; arbitrary expressions stay unevaluated | Compiler and Pallay |

## References and local evidence

The [metadata inventory][metadata-inventory], [rich reference study][rich-reference], [package fidelity spike][package-spike], [mixed-language spike][mixed-spike], and [derived-call experiment][derived-spike] document the existing evidence and limitations. The reference module README at `src/reference/README.md` links back to these requirements. These are development spikes, not the production registry contract.

<!-- References -->
[registry-issue]: https://github.com/encero-systems/incan.pub/issues/5
[field-issue]: https://github.com/encero-systems/incan/issues/2424
[deref-issue]: https://github.com/encero-systems/incan/issues/2425
[metadata-inventory]: authoring-spikes/api-metadata-inventory.md
[rich-reference]: authoring-spikes/rich-reference-example.md
[package-spike]: authoring-spikes/spike-02-package-fidelity.md
[mixed-spike]: authoring-spikes/spike-03-language-perspectives.md
[derived-spike]: authoring-spikes/spike-05-derived-calls.md
