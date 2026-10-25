# Activity observations

Weave can declare observations of its local projection lifecycle. Activities are authored in Incan and lowered into the existing browser plan. This is an optional observer boundary, not a collector or analytics service.

## Declare an activity

```incan
from pub::pallay import ActivityDeclaration, ActivityField, Value

activity = ActivityDeclaration(
    id="course.advance",
    transition="next",
    projection="lesson",
    fields=[ActivityField(name="lesson", value=Value.text("query-execution"))],
)
```

Pass `activities=[activity]` to `experience(...)`, or set `Experience.activities`. The course example declares this activity on its existing `next` transition. Merely declaring it does not enable collection.

The default stages are `Intent`, `Applied` and `Rejected`. `Intent` records a dispatch attempt for the declared transition, including an invalid payload. The following stage records whether the local reducer applied or rejected it. Rejection records no raw payload or error text. An unknown, undeclared transition emits nothing.

`Presented` is available explicitly through `stages=[ActivityStage.Presented]` with a declared projection node. It means the declared node exists within the mounted experience after initial bindings render. Missing nodes and nodes outside the mounted root do not emit it. It does not claim visibility, viewport exposure, reading or understanding; a hidden node can still be mounted. A presented-only declaration need not name a transition. Static lowering rejects activity declarations because it cannot execute their lifecycle.

## Fields and context

This initial contract supports only explicit literal labels: text, safe integer or boolean. Each field's minimization rule is `literal`; it has no access to event payload, page text, reducer state, browser location or storage. Labels are limited to sixteen uniquely named fields, with at most 256 characters per text value. Authors must still exclude sensitive or personal literals. Dynamic field mappings require a separate minimization contract and are not implemented here.

A host supplies `ActivityContext` after publishing: a site identifier, a non-personal canonical route without query or fragment, and the exact `sha256:` publication digest. Do not put `latest`, a branch name or a browser-derived URL into it. The digest is supplied after publishing to avoid a circular dependency on the plan's own bytes. Syntax checks do not authenticate that claim; a future provider must admit it against its publication catalog.

Each observation carries schema `pallay.activity-observation.v1`, publication context, experience and semantic-contract identities, activity identity, stage, bound transition/projection, and only the declared typed fields. Browser observations are untrusted. An `Applied` local projection is not an authoritative backend operation result or a durable user record.

## Browser adapter

The generic target mechanism accepts an optional third argument to `mount`. This is a host adapter API, not application authoring syntax:

```js
const memory = memoryActivityObserver(100);
const app = mount(plan, document, {
  activity: {
    enabled: true,
    context: {site: 'incan.io', route: '/learn/', publication: exactPublicationDigest},
    observe: memory.observe,
  },
});
```

Without explicit enablement, a callback and valid context, observation is a no-op. Invalid activity data also disables observation without changing dispatch. The generated `app.mjs` keeps collection disabled by calling `mount(plan, document)`.

Delivery happens after synchronous dispatch. Callback invocations preserve local declaration/lifecycle order; completion order is the observer's responsibility. A throw, rejected promise or unresolved promise does not change reducer state or hold later callback invocations. Observer configuration, context, declarations and field values are read once into validated snapshots, including accessor-backed inputs. Observations and their field records are frozen. Synchronous callbacks still share the browser event loop: this adapter does not isolate CPU-heavy or malicious host code.

The in-memory observer retains a bounded number of recent observations and exposes copied snapshots through `observations()` plus `clear()`. It performs no transport or persistence. There are no endpoint URLs, sessions, credentials, retries, storage or provider choices in the activity contract. Consent and site analytics policy remain separate; this slice does not enable production collection.

## Validation

`validate_activities` checks declaration identity, lifecycle targets, field uniqueness and scalar portability. Web lowering includes these diagnostics. `observe_activity` constructs the matching Incan record for a declared stage; callers must invoke it at the corresponding lifecycle boundary. Record construction alone is not proof that a transition occurred.

`tests/test_activity.incn` covers native contract and plan behavior. `tests/activity-runtime.test.mjs` exercises the generic runtime literal stored in Incan, including failure and latency isolation. That test does not compile Incan and is not a substitute for regenerated consumer outputs and reference-reducer parity. Use the package's native test/build gate before release.
