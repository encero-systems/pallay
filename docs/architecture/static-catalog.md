# Static catalog discovery

The catalog profile keeps filtering, ranking, pagination and interaction state in Incan. It is separate from documentation search: catalog queries use lowercase substring matching, preserve accents, and do not casefold sharp-s or rank full document text.

`CatalogPlan` supplies selected entries, explicit facet vocabularies, source-projection identity and a versioned normalization policy. The website adapter remains responsible for choosing a version and validating registry provenance. A registry checkpoint or a catalog source digest is not the website publication receipt.

`PreparedCatalog.prepare` validates the plan and normalizes text once. Entries use unique scoped ASCII identities (letters, digits, `.`, `_`, `-`, and `+` in each scope/name component), which give native and browser targets the same lexical tie order. Display descriptions and keywords remain Unicode. Destinations are canonical ordinary local routes. `evaluate` returns exact counts and ordered IDs; `entry` resolves only admitted IDs to their display records. No DOM text or arbitrary URL supplies package identity.

## Discovery rules

Every normalized query word must occur in the combined scoped name, description and keywords. Hyphens and underscores become spaces. With name sorting, exact short-name matches precede prefixes, then remaining matches; each group sorts by scoped identity. Version sorting orders by indexed version count. Build sorting places entries with indexed targets first. Both retain query filtering and scoped-name ties.

License identifiers and exact license expressions are distinct choices. Identifier extraction ignores `AND`, `OR`, and the exception following `WITH`; it is a discovery aid, not an SPDX compliance decision. Category and indexed-platform filters combine with the query and license choice. An indexed target is not a claim that a package works on every matching platform.

Pages contain 50 entries. Counts cover all matches before pagination; out-of-range page requests clamp to the available pages. Unknown facets return Invalid with a reset explanation, rather than showing an All control while silently filtering on an invisible value. An empty result is a measured zero-match result, not an unavailable catalog.

## Deterministic text policy

Catalog normalization uses Unicode17 default lowercase, including final-sigma context, and ECMAScript whitespace. FEFF is whitespace; NEL is not. Accents, ligatures and sharp-s remain distinct. Native and browser targets must use the emitted table identity rather than their host Unicode libraries.

`CatalogTextRules.prepare` constructs private normalization tables from the embedded policy. Its `normalize`, `trim`, and `terms` methods expose operations without exposing mutable tables. Trimming traverses a scalar list so long whitespace runs do not repeatedly index UTF-8 text.

The existing Unicode16 files are reused as a base. A 1941-byte audited delta projects official Unicode17 data; URLs, source hashes and the shared Unicode license are retained under `tools/unicode/`. Documentation search keeps its existing Unicode16 normalization. This is a deterministic catalog policy, not a claim that every historical browser used Unicode17. The current retained Node comparator uses Unicode17, and the frozen 1311-entry corpus also matched the prior 16 projection.

## Interaction state

`CatalogSession` distinguishes requested controls from the latest accepted controls. Input changes update requested state immediately and request a 120ms debounce timer. A timer completion must match the current generation and revision. Filter, submit, reset and browser-history actions cancel that debounce; only the latest accepted evaluation may update results or history.

Live input replaces history. Explicit actions push history. Initial preparation and history restoration keep history unchanged. A stale worker result can release the worker for the current request but cannot commit old rows or old URLs. Failure keeps ordinary static browse content available; it does not turn stale results into current results.

Page strings use canonical positive decimal syntax. Exponent, hexadecimal, whitespace-padded and leading-zero forms now select page one rather than inheriting JavaScript `Number` coercions. Ordinary decimal links are preserved.

## Integration boundary

This first slice provides the prepared evaluator and session source. The shared browser component, publication resources, branded website adapter and provider-neutral activity hooks remain separate work. Embedding the old catalog script would not satisfy that migration. Native public-import tests and actual browser/full-corpus parity are acceptance gates; host comparator checks alone do not prove the Incan implementation runs.
