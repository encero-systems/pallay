# Rich API reference design example

**24 October 2026.** The next design study combines the readable overview/field table and the annotated-detail approach. Its real input is the prepared stdlib's `std.logging.LogRecord`, replacing the sparse `File` example. This is a presentation study, not an implemented reference renderer.

## Checked input

Using the same prepared Incan binary recorded in the [inventory](api-metadata-inventory.md), both commands succeeded:

```bash
incan tools metadata api <prepared>/loaves/stdlib/observability/src/logging.incn --format json
incan inspect registry features::features --project <prepared>/loaves/stdlib/core/src/features.incn --format json
```

The capture is under ignored `target/api-inventory/2026-10-24/rich-example/`, with full outputs, extracted model/capability records and a manifest of source/output/compiler hashes. All 12 `LogRecord` fields have nonempty checked aliases and descriptions. Three explicit methods are exported: `emit`, `render` and `render_human`.

| Canonical name | Wire alias | Source type | Default evidence |
| --- | --- | --- | --- |
| `timestamp` | `Timestamp` | `Timestamp` | Required |
| `observed_timestamp` | `ObservedTimestamp` | `Option[Timestamp]` | `None` |
| `trace_id` | `TraceId` | `Option[TraceId]` | `None` |
| `span_id` | `SpanId` | `Option[SpanId]` | `None` |
| `trace_flags` | `TraceFlags` | `Option[TraceFlags]` | `None` |
| `severity_text` | `SeverityText` | `str` | Required |
| `severity_number` | `SeverityNumber` | `int` | Required |
| `body` | `Body` | `TelemetryValue` | Required |
| `resource` | `Resource` | `Resource` | Required |
| `instrumentation_scope` | `InstrumentationScope` | `InstrumentationScope` | Required |
| `attributes` | `Attributes` | `Attributes` | Declared; expression absent from checked output |
| `event_name` | `EventName` | `Option[str]` | `None` |

Unlike the earlier sampled models, these fields exercise the description and alias capabilities already present in Incan. In the inspected language reference these schema annotations are model-only; a class such as `File` was a poor example for testing their presentation.

## Combined presentation

- Keep a readable model overview with its trait (`Serialize`), purpose and a complete searchable field table.
- Show the canonical name first. Place the labeled wire alias beneath it; do not silently substitute the alias for the Incan name. This avoids spending another wide table column on aliases while keeping them immediately discoverable.
- Keep type, description and required/default status visible. A type accepting `None` is separate from a constructor argument having a default.
- Select `observed_timestamp` for the annotated side rail: full description, canonical identity, wire alias, `Option[Timestamp]`, known `None` default and source link. This selection should remain linkable and keyboard accessible; hover must not be the sole access path.
- Use linked nested types rather than expanding every nested model into the field table. `TelemetryValue`, `Resource` and `InstrumentationScope` provide real drill-down cases.
- Keep a short method overview with full signatures and prose. Expand `render(self, config: LoggingConfig) -> str` into the broader reading area, with its configuration type linked. Preserve `emit(...)->None` as a distinct operation; an immutable receiver does not imply effect-free behavior.
- Offer a small inspector for exact descriptors/source evidence instead of making hashes and metadata dumps prominent.

## Scope of feature metadata

The checked feature registry contains the `StdLogging` descriptor with since `0.3`, stability `Stable`, RFC `072`, activation guidance, summary, canonical forms and documentation references. Its actual subject is the `features` compilation unit. It is not a checked lifecycle annotation on `logging::LogRecord`, a method or a field.

For this design study it may appear as an explicitly labeled **Related capability: structured logging** section. Do not turn its values into an unqualified `LogRecord since 0.3` badge, infer the association from an arbitrary string match, or invent per-field availability/deprecation facts. A direct registry-to-API identity association remains a separate proof.

No deprecated production API is present in this example. A later lifecycle example should use a real described declaration or an explicitly labeled fixture. Do not manufacture a warning merely to fill the layout.

## Questions this example can expose

Can readers distinguish canonical name from wire alias, required from nullable/defaulted fields, and plain values from linked nested models? Does a selected field have sufficient room for its full description? Can readers find the right method and understand the result without navigating away from the model? Are related capability facts visibly scoped? These are the acceptance questions for the next visual, rather than whether a sparse page looks attractive.
