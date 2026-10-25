# Existing Incan products through Pallay

The Koheesio migration adds a browser document profile alongside executable Weave. It preserves an existing product's rich composition and real backend while moving its application bindings into ordinary Incan. It does not replace the scalar Weave reducer, semantic v2 authority, or the broader v0.1 release requirements.

## Boundary

`DocumentPage` holds a structured `DocumentNode`, declared style/data resources, remote views, panes, an optional interactive workflow graph and explicit server commands. Existing Incan template renderers can migrate through `parse_template`; new composition can use `element` and `content` directly. There is no opaque HTML or consumer-script parameter. Executable markup is rejected; JSON resources and registered mechanisms are lowered separately.

`RemoteView` declares string-valued projection fields, initialization, request parameters, delegated gestures, field updates and fragment installation. `ViewEdit` reads pre-gesture state, element attributes, a control value or a literal. Same-selection toggles can be scoped to another field, preserving the distinction between selecting the same task/run pair and the same task in another run. Registered transport keeps the newest request authoritative and preserves focus, caret and scroll where corresponding controls survive.

`SplitPane` and `DetailDock` declare geometry, collapse behavior and optional session storage. `GraphView` consumes the original Incan graph plan; its target mechanism measures only visible nodes/groups, prunes empty columns, places nested groups, and handles pan/zoom/hover. Selection, canvas clearing, geometry, event ports and active/unavailable observation states are declared in Incan. The current profile supports one interactive graph per document. Koheesio's dashboard neighborhood is a server-rendered view over the same canonical workflow edges.

`ViewCommand` is an explicit request to an existing server adapter. Inputs are declared from literals, clicked attributes, form fields or known projection fields. Completion carries the requested arguments so observers retain the correct execution identity during recovery. A browser click does not fabricate engine state, admission, authorization, idempotency or a governed decision outcome.

## Authority and conformance limits

This is a server-projection compatibility profile. It does not claim to implement semantic v2 observation/candidate/decision reconciliation, operation envelopes, durable recovery, cross-device coordination or native/Omerus delivery. Existing server adapters retain authority. An application requiring those governed effects must use an implemented semantic adapter; this document profile cannot stand in for it or claim full v0.1 conformance.

Pallay owns the authoring records, validation and lowering policy in Incan. The reviewable JavaScript under `src/targets/mechanisms/` implements reusable browser mechanisms and is embedded by `tools/embed-document-runtime.py`. It is not a second application authoring API. Omerus remains the intended companion boundary for reusable runtime mechanics; this bootstrap browser implementation is not evidence of native support.

## Verification and toolchain

Use the same Incan compiler/library format for a product and its Pallay dependency. The actual Koheesio consumer uses Incan 0.6; `loaf.toml` supports that package layout. The foundation's older `incan.toml` remains for its original 0.5 tooling; artifacts from the two formats are not interchangeable.

For the prepared 0.6 compiler:

```sh
incan lock
incan oven bake --project .
incan test tests
node --test tests/browser/runtime.test.mjs tests/document-runtime.test.mjs
```

The pure library/test gates and the real web consumer delivery gate are distinct. The current Koheesio development builder records the known Oven #2241/web-extern failures and may compile unchanged generated projects with the matching toolchain. That workaround does not close Oven release acceptance. Koheesio's product source, adapter records, exact assets and browser behavior supply migration evidence; `examples/koheesio` remains an independent fixture.
