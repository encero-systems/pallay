# Rich API reference render

The executable documentation consumer now projects the approved module catalog and rich declaration designs through Pallay. The example is the prepared toolchain's actual `std.logging` API and its telemetry type dependencies. It extends the existing `/api/surface/` experiment rather than replacing the documentation consumer or adding another frontend stack.

## Authorship and provenance

Pallay's `reference.catalog_records`, `catalog_compiler`, `catalog_presentation` and `catalog_layout` modules define the typed reference, checked-metadata adapter, document components, appearance and interaction bindings in Incan. The existing document browser lowering supplies event delivery and fragment replacement. No new Rust or consumer JavaScript is authored for this render. The development wrapper uses Python to create a small route inventory; Incan revalidates that inventory against the checked public declarations before publication.

The build retains source snapshots, checked compiler metadata and producer manifests for logging and telemetry. Each source snapshot and live source must match the captured digest. Related capability metadata is separately captured from the checked feature registry. The original `features` compilation subject remains explicit: the logging capability's version and stability are related catalog context, not an invented annotation on `LogRecord`.

The richer adapter selects declarations by the checked public namespace rather than publishing implementation aliases. It preserves the exact type shape the compiler exports. A reference type is shown as `Ref[...]` only when that is the actual checked type, never inferred as `Borrowed[...]` from a parameter name or receiver. Unknown default expressions remain unknown, with an explicit explanation and access to the exact metadata.

## Editorial links

The docs-site's `CatalogGuide` associates a module with its introduction, quickstart, task links, guide pages and cross-module type destinations. Guides can link to an API declaration or a field such as `/api/std/logging/LogRecord/#field=body`; the API can link back to the guide. The shared publication pipeline validates these targets before activation. This establishes configuration-owned associations now, leaving source-owned guide annotations as a separate extension rather than inventing annotation syntax.

## Current interaction surface

- Module search matches every query term against public names and descriptions; kind filters select functions, models, enums or newtypes.
- Model field search includes names, descriptions, aliases and types. Selecting a field updates its right-hand inspector and the shared URL.
- Fields and methods have direct section links. Methods use native expandable disclosures with typed parameters, returns and receiver information.
- Known nominal types link to their declaration pages. Source and checked metadata have read-only inspection pages.
- The initial publication contains 76 documentation pages. The original API surface and Incan Book remain in the same generation.

## Evidence and limits

The local native executable publishes the pages successfully. Independent HTTP checks compare all 12 `LogRecord` field names, wire aliases and descriptions with captured checked facts, resolve all local links and anchors on six representative pages, and exercise module search, alias search and field selection. The evidence file is `examples/docs-site/target/api-evidence/rich-reference-http.json`. Browser checks and design comparisons are recorded in the root `design-qa.md`.

This is an executable documentation spike, not a claim that every Incan API shape is supported. The selected modules exercise 11 logging exports and 10 telemetry exports. Full package/reexport resolution, generic API declarations, data-bearing enums and custom guide annotations still need separate coverage. The normal prepared-toolchain delivery path remains blocked by Incan issue #2241; the existing local fallback builds unchanged compiler-generated Rust and verifies its hashes. That fallback is not release-packaging proof.
