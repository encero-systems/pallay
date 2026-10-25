#!/usr/bin/env python3
"""Embed reviewable target mechanisms; consumers cannot supply executable controller strings."""
import json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
parts=['"""Generated browser target mechanisms. Edit src/targets/mechanisms; run tools/embed-document-runtime.py."""\n']
for name, filename in [('document_runtime','document.js'),('graph_runtime','graph.js')]:
    path=root/'src/targets/mechanisms'/filename
    text=path.read_text() if path.exists() else ''
    parts.append(f'\npub def {name}() -> str:\n    """Emit the registered {name.replace("_", " ")} mechanism."""\n    return {json.dumps(text,ensure_ascii=False)}\n')
(root/'src/targets/document_runtime.incn').write_text('\n'.join(parts))
