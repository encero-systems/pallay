# Unpublished compiler follow-up: imports used by synthesized values

Suggested title: `bug - imported types used only by model field defaults are omitted from emitted imports`

Labels: bug. Issue type: Bug. This draft has not been published. A tracker search for `default field imported constructor` found no exact duplicate; #886 concerns imported private fields and is not confirmed to cover this case. Current development lines have not been tested.

## Area

Compiler (frontend/backend/codegen)

## Summary

A model-valued field default is expanded at the caller, but the referenced imported type is not kept in the emitted Rust imports. Even an explicit source import is dropped when it is only needed by the synthesized default expression. The diagram test build reported Rust E0422 for `Appearance`.

The workaround is entirely Incan: pass the model-valued argument explicitly. The authoring helpers do this internally. An inferred empty `DocumentNode` list also needed an explicit Incan type annotation in the SVG primitive helper; that additional observation has not been independently minimized.

## Reproduction steps

Create `models.incn`:

```incan
pub model Appearance:
    pub icon: str = "none"

pub model Node:
    pub appearance: Appearance = Appearance()
```

Create `main.incn`:

```incan
from models import Appearance, Node

def main() -> None:
    node = Node()
    println(node.appearance.icon)
```

Run `incan --emit-rust main.incn`. The reduced emission case has been verified: the output imports `Node`, drops `Appearance`, then constructs `Appearance` unqualified. Change the construction to `Node(appearance=Appearance())` and rerun; the `Appearance` import is retained. The reduced case was checked at emission; the E0422 compile failure was observed in the original diagram test build.

## Output / logs

The failing generated output contains:

```rust
use crate::models::Node;
// No Appearance import.
let node = Node { appearance: Appearance { icon: "none".to_string() } };
```

Expected: qualify the synthesized constructor or retain the required import. No generated Rust has been edited.

## Environment

Prepared Incan 0.6.0-dev.6 development compiler on macOS arm64. Non-blocking for the diagram engine, which supplies explicit Incan defaults and typed document-node children. This is not a claim about the latest development compiler.
