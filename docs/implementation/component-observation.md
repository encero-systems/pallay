# Component observations

This experimental contract complements `ActivityObservation`; the existing Weave declaration fields remain literal-only. `ComponentObservation` has schema `pallay.component-observation.v1`, the existing site/route/publication context, an authored component identity and kind, lifecycle stage, a closed outcome, optional displayed and total counts, and an optional admitted content identity. It carries no raw input, arbitrary fields, titles, excerpts, worker diagnostics, delivery identity or timestamp.

The kinds are document, search and catalog. Document presentation describes a declared node mounted in the document, including hidden nodes; it is not evidence of viewing or reading. Activation describes intent on a declared current link or button, not a successful navigation, installation or download. Result observations describe accepted local component outcomes. They grant no server authority.

## Search counts

`SearchOutcome.total` is an optional exact match count before the display limit. Current native and browser evaluators retain it after matching and before slicing, without changing ranking, status or result order. Idle, invalid and unavailable outcomes have no total. Older manually constructed or supplied outcomes can omit it, in which case observation keeps it unknown.

A zero display limit preserves the existing Empty UI outcome even when the exact total is positive. Consequently, **zero-match metrics require a known total of zero**; Empty alone is not a no-match claim. `displayedCount` is the emitted list length. Catalog totals are exact before pagination; the generic observation constructor requires that total for catalog results. The catalog browser adapter is a separate, pending integration.

`observe_search_completion` applies the existing session transition and projects only a current accepted result, invalid query outcome or newly unavailable session. Stale generations/revisions, duplicate completions, idle and rendering notifications do not emit. `observe_search_selection` only projects an activated current result whose admitted route has an authored content mapping. Focus alone is not selection intent. No raw query, result title, excerpt or selected URL is emitted.

## Declarations and enablement

`StaticSearch.activity` optionally accepts `SearchActivity` with a search `ComponentActivity` declaration and `SearchActivityContent` mappings. Lowering requires every mapping to name a route in the admitted search plan. The small bootstrap contains the declaration, not enablement, observer callback or publication context.

`DocumentPage.activities` optionally accepts document declarations with `DocumentActivityBinding` lists for presentation and activation. Bindings require exact unique node IDs; activations require links or buttons. They do not inspect arbitrary DOM text or infer destination identity from an href.

The generated host APIs accept explicit observer options:

- `PallayStaticSearch.mount(bootstrap, document, initial, {activity: {enabled: true, context, observe}})`.
- `PallayDocument.observeActivity({activity: {enabled: true, context, observe}})` after ordinary document mounting.

These are generic target ports for controlled host adapters, not application-authored JavaScript semantics. Existing auto-mounting remains disabled. Missing enablement, callback or valid context produces no observations. Options and declaration content identities are snapshotted; records are frozen. Each callback is scheduled independently; throws, rejected promises and unresolved promises do not change the component result or hold later callbacks. A synchronously CPU-bound callback is not isolated from the JavaScript thread.

A bounded local observer may consume these records without an Analytics service. Provider admission must separately bind approved sites, publications, components, stages and content identities. Publication claims are untrusted browser claims. No collector, storage, session identity, retry, source authentication or production policy is introduced here.

## Evidence boundary

Native tests and shared host tests exercise the same independently written summary cases. Host tests additionally exercise actual generated search bindings, stale results, ordinary link activation and disabled auto-mounting. Until the native gate and actual consumer browser gate run, those are prepared tests and host evidence only. Catalog component wiring, real website capture, the Encero adapter and the controlled-local Analytics report are separate acceptance steps; this contract alone does not establish them.

Document and search targets may carry the same component mechanism. Its initializer
reuses the compatible version already loaded, including the document controller
registry. Loading either target again therefore preserves cleanup: a disabled
remount removes the existing observer, and an enabled remount replaces it.

### Canonical capture encoding

`PallayComponentActivity.serialize(record)` matches the native
`component_observation_json` field order and JSON escaping. It emits one compact
object with the documented11 fields, escapes `<`, `>` and `&` as `\u003c`,
`\u003e` and `\u0026`, preserves Unicode, and uses ordinary JSON control escapes.
Capture hosts must use this serializer instead of assuming `JSON.stringify` has
the same bytes. Extra keys, aliases, missing fields and unsupported primitive types
are refused, rather than discarded or coerced. This is serialization of a typed
observation, not declaration admission or producer authentication.

Canonical capture text is separate from HTML embedding: it is the retained record
string, not an HTML fragment. The local adapter can verify those exact bytes before
encoding the Analytics event. This adds no collector, transport or storage policy.
The compatible runtime upgrade adds the serializer without replacing existing
observer/controller closures. Independent byte fixtures cover `/a&b/`, `<`/`>`,
Unicode and escaped controls; actual native execution is a separate acceptance gate.
