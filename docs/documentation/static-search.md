# Static documentation search

The documentation profile projects page titles, body text, headings and routes into `SearchPlan`. `prepare_search` validates and normalizes that plan into retained `PreparedSearch` state. Repeated native queries use `evaluate_prepared_search`. The same checked operations are available as `PreparedSearch.prepare(plan)` and `prepared.evaluate(query)`; construction and evaluation live on the model so its validated fields remain private. The one-shot `evaluate_search` and existing `search_docs` convenience functions prepare per call; use retained state for interactive consumers. `search_plan_json` emits `pallay.ranked-search.v1`, and `search_runtime` supplies Pallay's generic browser target. A website does not author a second search engine. The older `pallay.docs-index.v1` browse index remains available unchanged; it lacks the headings and explicit policy required by ranked search.

`docs_files` now includes the generated target and a search page with the real corpus. A reduced navigation index is insufficient because it omits body text. The static page includes normal links before JavaScript runs, enables its search controls on successful binding, and restores the original browse nodes on any unavailable outcome, including failures after successful results. Static search does not contact an API or inspect rendered DOM text. It requires the generated script and corpus to be loaded; it does not install a service worker or promise offline caching.

## Preparation and query work

Preparation loads the Unicode tables once and normalizes titles, bodies and headings. The browser target mirrors this through `prepare` and `evaluatePrepared`; mounted search retains the prepared handle. Checked corpus identities and policy are snapshotted, so later source-plan edits do not change active results. To change the corpus, prepare a new plan.

Prepared documents retain normalized strings and sparse source-offset checkpoints. A checkpoint is needed only when the next normalized scalar no longer corresponds to the next original scalar. This preserves expanding folds and reordered marks without sending per-character arrays in the projection. Query evaluation normalizes the short query, ranks prepared strings, then produces excerpts for the selected hits. Native normalization traverses scalars directly instead of repeatedly indexing UTF-8 strings. Combining-class insertion ordering can still have quadratic worst-case work on pathological combining runs; it is preparation work for corpus text, not repeated corpus processing per query.

Cold preparation is synchronous in this version. Large corpora still require actual browser/phone preparation and memory measurements before release. Host tests do not establish responsiveness on those devices.

## Ranking and outcomes

Every query term must occur in the title or body. Each matching title adds 10, each matching body adds 1, and every matching heading adds 4. Repeated terms retain their contributions. After summing those integer contributions, the page’s finite, nonnegative `boost` multiplies the base score once. The default is 1.0; typed front matter `search.boost` supplies the value through `MarkdownMetadata.search_boost`. A boost of 0.4 reduces rank, while 2, 3 or 4 increases it. Zero boost keeps an eligible page at score zero; it does not exclude it. All-term eligibility is independent of both the policy weights and boost, so zero-weight plans also retain matches. Equal effective scores retain corpus order. Defaults remain 20 results, a 200-code-point query limit, and 240-code-point excerpts starting up to 80 code points before the first query term's first body match. A title-only match starts its excerpt at the beginning.

The projection explicitly carries weights, query/result bounds, excerpt/context lengths and normalization identity. Supported bounds are query 1–2000, limit 0–10000, excerpt/context 0–10000, weights 0–1000000 and at most 10000 headings per entry. Routes must be unique root-relative publication paths. Internal spaces retain their publication spelling; ordinary browser links percent-encode them when resolving the URL. Controls, external/network-path destinations and unsafe URL delimiters are rejected. Unsupported schemas, incompatible normalization identities and malformed browser data produce `Unavailable`; overlong queries produce `Invalid`. Blank queries produce `Idle`, valid queries with no hits produce `Empty`, and matches produce `Results`.

`DocsSearchHit.score` is now `float`, rather than `int`. Decimal values are not rounded; evaluation uses one binary floating-point multiplication after exact integer base scoring. Default-weight ordering and numeric scores are unchanged.

A missing `boost` in an earlier v1 projection means 1.0. An explicit null, malformed type, negative or nonfinite value is rejected during preparation. A finite boost whose weighted score overflows produces `Unavailable` for the query. Native serialization cannot represent nonfinite JSON numbers: it emits an explicit null boost, which the browser rejects as unavailable, rather than substituting a neutral boost or panicking. This sentinel is only for invalid input; valid metadata retains its number.

## Unicode contract and migration

Both targets use the same pinned Unicode 16.0.0 tables: canonical decomposition, full default case folding, then canonical decomposition and stable combining-class order. They do not use browser or operating-system case conversion, normalization or collation. The plan's normalization identity includes the exact generated-data SHA-256. Source URLs, hashes and the Unicode license are retained under `tools/unicode`; the generated target includes the license notice.

Compared with the earlier host-dependent lowercase/literal-space search, this deliberately adds canonical-equivalent matching (`é`/`é`), full-fold matches (`Straße`/`STRASSE`) and Unicode White_Space tokenization. It does not strip accents or apply compatibility normalization. Unicode characters introduced after this pinned version remain unchanged unless the data version is explicitly updated. Display text and routes retain their original spelling.

Lengths and excerpts count Unicode scalar values, not UTF-16 units or grapheme clusters. Every normalized scalar retains its original text position, including expanding folds and reordered combining marks. This corrects the old assumption that a lowercase-string offset always indexes the original text. A grapheme may cross an excerpt boundary; grapheme-aware presentation is not part of this version.

## Binding and navigation

`SearchBindings` declares input, results, live-status and optional visual-count identities, plus reader-facing status messages. The current browser binding requires all four nodes; the count node may be hidden. The results are ordinary anchors with text inserted through DOM text APIs. Input and result-list arrow keys move through current result identities and focus their links, clamping at the ends. Escape clears selection and returns focus to the input. Enter in the input activates only a selected current result; Enter on a focused result and Tab retain ordinary browser behavior. Editing the query clears selection. Unknown or stale result identities cannot create a navigation destination.

The optional activity API is disconnected. This target has no observer, transport, query logging, local storage or query-history writes. An initial `q` URL parameter can populate the search; ordinary HTTP request logging is outside this local evaluator's guarantees.

## Verification and development

`tests/fixtures/search/parity.json` contains independently specified expected status, ordered routes/scores and exact excerpts used by both native and browser tests. Host tests additionally check malformed input, keyboard bindings, ordinary anchors and inert rendering of hostile display text. Native tests exercise the public facade, existing-helper delegation and shared static output.

Regenerate data with `node tools/generate-search-data.mjs`; it verifies the retained source hashes before generating tables. Regenerate target embedding with `node tools/embed-search-runtime.mjs`. These are developer regeneration tools, not publication runtime dependencies. Generated Incan carriers are committed.

Run `PALLAY_JSDOM_PATH=/path/to/jsdom node --test tests/search-runtime.test.mjs` for target/DOM checks. Run `incan test tests/test_search.incn` from the package root using the matched package toolchain for native proof. At implementation handoff, host checks and source parsing were exercised; native 0.6 execution, full generated-page browser checks and publication performance remain pending. Host results alone do not establish native/browser conformance.
