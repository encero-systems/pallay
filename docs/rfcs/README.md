# Pallay RFCs

Pallay RFCs define normative user-facing behavior and architectural contracts. The [positioning paper](../whitepapers/pallay.md) explains Pallay's overall story; [architecture decisions](../architecture/README.md) record durable boundaries; RFCs specify the contracts that implementations must satisfy.

## Current corpus

| RFC | Title | Status |
| --- | --- | --- |
| [000](000_pallay_charter.md) | Project Charter and Weave Architecture | Draft |
| [001](001_surface_syntax.md) | Executable Surface Composition | Draft |
| [002](002_content_binding_syntax.md) | Executable Projection Bindings | Draft |
| [003](003_interaction_action_syntax.md) | Effects, Flows and Executable Projection Transitions | Draft |
| [016](016_versioned_interactive_activity_artifacts.md) | Versioned Interactive Activity Artifacts | Draft |
| [017](017_generative_panels.md) | Generative Panels | Draft |

RFC numbers 004 through 015 remain reserved while their previous Drafts are rebuilt against RFC 000. Drafts 001–003 now specify the executable foundation and retain broader v0.1 obligations. Their proposed dispositions are recorded in the [RFC reconciliation matrix](RECONCILIATION.md). The old Draft bodies are retained only in the maintainer's ignored research archive and are not part of the public design.

## RFC principles

- RFCs describe intended design, not implementation diaries.
- RFCs start from the desired end state before rollout details.
- Normative rules must not depend on ignored research.
- Accepted RFCs are amended or superseded deliberately rather than rewritten into progress logs.
- Syntax RFCs must name the semantic contract they express and the ordinary-Incan model to which they lower.
- Target RFCs must distinguish authored semantics from substrate mechanics.
- Domain profiles may reuse Pallay contracts but must not turn domain meaning into Pallay's universal ontology.

## Required metadata

Each RFC includes:

```markdown
- **Status:** Draft | Accepted | Superseded | Implemented | Rejected
- **Created:** YYYY-MM-DD
- **Author(s):** ...
- **Related:** ...
- **Issue:** ...
- **RFC PR:** ...
- **Parent issue:** ...
- **Written against:** ...
- **Shipped in:** ...
```

Use [TEMPLATE.md](TEMPLATE.md) for new RFCs.

