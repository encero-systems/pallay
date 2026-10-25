# Compiler follow-up draft: string comprehension lowering

Suggested title: `bug - string comprehension emits a collection iterator and fails to compile`

Labels: `bug`. Issue type: Bug. This is an unpublished draft against the prepared compiler, not a claim that current main still has the defect.

## Area

Compiler (frontend/backend/codegen).

## Summary

A comprehension over an Incan string is accepted but emits `.iter().cloned()` on a Rust `String`, which does not compile. A plain character loop preserves the intended Unicode iteration and compiles. The documentation highlighter uses that Incan workaround; generated output is never patched.

## Reproduction steps

Create `repro.incn`:

```incan
def main() -> None:
    source = "é🐍"
    characters = [ch for ch in source]
    println(characters)
```

Run `incan build repro.incn`. Expected: a list containing the two Unicode characters. Actual generated Rust:

```rust
let characters = (source).iter().cloned().map(|ch| ch).collect::<Vec<_>>();
```

## Output / logs

`E0599: no method named iter found for struct String in the current scope`.

## Environment

macOS, Rust 1.98.0, Incan 0.6.0-dev.6, prepared compiler source commit `5804cb5766552d73cef839c46e51bdd8c0150736`. The standalone build reproduces the same emission failure as the Pallay library build.

Duplicate search covered open and closed comprehension/string issues. [Closed issue #1490](https://github.com/encero-systems/incan/issues/1490) reports the related Rust-iterator case, rather than this built-in string case. Current-main verification is still needed before publishing a new issue. The reduced source is retained under `tests/repros/markdown_string_comprehension.incn`.
