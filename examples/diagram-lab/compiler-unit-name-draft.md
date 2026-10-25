# Unpublished compiler follow-up: user model named Unit

Suggested title: `bug - user model Unit is accepted as a constructor but resolves as the unit type in list annotations`

Labels: bug. Issue type: Bug. This is a ready-to-file draft, not a published issue. Duplicate searches for `Unit model` and `"Unit" "shadow"` found no matching report; broad roadmap results are not evidence that this defect is tracked. Current compiler development lines have not been tested.

## Area

Compiler (frontend/backend/codegen)

## Summary

A user model named `Unit` can be constructed, but a `list[Unit]` annotation resolves to a different type with no model fields. The compiler reports `expected 'Unit', found 'Unit'`. If the name is reserved, the declaration should receive an explicit diagnostic; otherwise the user model should resolve consistently.

This is non-blocking for the diagram lab. Renaming the private helper to `PlacementBlock` preserves behavior and passes type checking. No Rust bridge is needed.

## Reproduction steps

Save the following as `repro.incn`, then run `incan check repro.incn`:

```incan
model Unit:
    value: int

def main() -> None:
    mut units: list[Unit] = []
    units.append(Unit(value=1))
    for unit in units:
        println(unit.value)
```

Replace both type references and the declaration with `PlacementBlock` as a passing comparison.

## Output / logs

```text
type error: Type mismatch: expected 'Unit', found 'Unit'
  units.append(Unit(value=1))
type error: Type 'Unit' has no field 'value'
  println(unit.value)
```

## Environment

Prepared Incan 0.6.0-dev.6 development compiler on macOS arm64; the application experiment uses its existing compatible toolchain. Command: `incan check repro.incn`. This observation is specific to that prepared compiler, not a claim about the latest development line.
