# Compiler follow-up draft

**Suggested title:** bug - assertion messages move String fields out of borrowed loop items

**Labels:** bug

**Issue type:** Bug

## Area

- Compiler (frontend/backend/codegen)

## Summary

Expected: a string-valued field of a loop item should be usable as a testing assertion's diagnostic message without moving it out of a shared reference.

Actual: the diagram gallery test harness generated `let __incan_assert_msg = item.id;` while `item` was borrowed. Rust rejected this with E0507. Using a constructed message string preserved the assertion and allowed all ten diagram tests to pass. No generated Rust was edited.

## Reproduction steps

The observed reproducer is the gallery test's loop over example records:

```incan
for item in cases:
    assert_false(item.expectation == "unsupported", item.id)
```

A reduced standalone candidate is:

```incan
from std.testing import assert_false

model Item:
    label: str

def test_message() -> None:
    items = [Item(label="reason")]
    for item in items:
        assert_false(false, item.label)
```

Run it with `incan test tests`. The full gallery failure is verified; independent execution of this reduced candidate remains unconfirmed because its separate Oven bake refused source authority during preparation. Do not publish this draft as a fully minimized verified reproducer until that separate gate is resolved.

## Output / logs

```text
error[E0507]: cannot move out of `item.id` which is behind a shared reference
let __incan_assert_msg = item.id;
move occurs because `item.id` has type `String`, which does not implement Copy
```

The test runner's accumulated warning output initially obscured the diagnostic. Repeating the same generated rustc invocation with warnings disabled exposed it; generated source remained unchanged.

## Environment

macOS; Incan 0.6.0-dev.6, compiler commit 5804cb5766552d73cef839c46e51bdd8c0150736; matching prepared Rust 1.98.0 toolchain.

Duplicate searches covered `assert message move` and `E0507 assert` in open and closed Incan issues. [Closed issue #616](https://github.com/encero-systems/incan/issues/616) describes related borrowed-loop-field moves into assignments/list operations, but does not establish that the assertion-message path is covered. No new issue was published.

The non-blocking workaround is an owned diagnostic expression, such as `"Unexpected rendered case: " + item.id`. Assertion semantics remain the same. This follow-up is separate from the diagram vocabulary and layout findings.
