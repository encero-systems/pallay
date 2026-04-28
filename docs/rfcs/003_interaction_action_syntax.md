# Pallay RFC 003: Interaction and Action Syntax

- **Status:** Draft
- **Created:** 2026-04-28
- **Author(s):** Danny Meijer
- **Related:** Pallay RFC 000, Pallay RFC 001
- **Issue:** -
- **RFC PR:** -
- **Written against:** Incan v0.2 direction
- **Shipped in:** -

## Summary

This RFC defines the proposed syntax shape for interactions and actions in Pallay.

Pallay should eventually describe not only what is rendered, but what a user or system can do from a surface. Those actions should be typed, inspectable, and bound to explicit interaction boundaries before they are executed or delegated.

This RFC is intentionally directional. It should not block the initial static content work described in RFCs 001 and 002.

## Core model

Interaction syntax extends a surface from rendered content to governed action:

```text
surface
  -> page
  -> region
  -> interaction
  -> action
  -> evidence
```

A rendered surface that permits an action should expose what action is possible, under which context, with which inputs, and what evidence should be emitted.

## Motivation

Experience surfaces are not only read paths. They are decision and action paths.

Examples:

- submit a form
- approve a change
- export data
- run a workflow
- call an API
- trigger an agent task
- acknowledge a warning
- request access

If these actions are implemented as renderer callbacks or framework glue, they become hard to inspect before interaction. Pallay should make actions part of the surface model.

## Goals

- Define a syntax shape for user and system actions.
- Make interaction boundaries explicit.
- Define typed inputs for actions.
- Separate rendered affordances from action semantics.
- Preserve evidence at the point of interaction.
- Keep action syntax independent of any frontend framework.

## Non-goals

- Define runtime authorization.
- Define workflow execution.
- Define agent planning.
- Define API transport.
- Define form rendering details.
- Define all possible action kinds.
- Implement action execution in the first static-site target.

## Guide-level explanation

### Action declaration

An action describes something a surface can initiate.

Illustrative syntax:

```incan
action RequestAccess {
    input reason: str
    input scope: str

    emits AccessRequest
}
```

The action declaration defines shape, not implementation.

### Interaction declaration

An interaction binds a rendered affordance to an action.

Illustrative syntax:

```incan
page DatasetPage {
    route = "/datasets/{dataset_id}"
    layout = DetailLayout

    region actions {
        interaction RequestDatasetAccess {
            label = "Request access"
            action = RequestAccess

            input scope = route.dataset_id
        }
    }
}
```

The rendered button, form, API affordance, or assistant command is a projection of this interaction boundary.

### Form-shaped interaction

Form-like interactions should be typed before rendering.

Illustrative syntax:

```incan
interaction ContactForm {
    action = SubmitContactRequest

    field name: str
    field email: str
    field message: str

    evidence {
        capture source_page
        capture submitted_at
    }
}
```

The final renderer may display a form, modal, assistant prompt, or API endpoint. The interaction artifact remains the same.

### Evidence declaration

An action-capable interaction should describe what evidence is required.

Illustrative syntax:

```incan
interaction ExportReport {
    action = ExportCurrentReport

    evidence {
        capture user
        capture route
        capture filters
        capture timestamp
    }
}
```

Evidence is part of the interaction model, not an afterthought.

## Reference-level explanation

### 1. Action

An `action` declaration should define:

```text
name
inputs
output or event
capability target
evidence requirements
```

The action declaration should not define transport or runtime execution.

### 2. Interaction

An `interaction` declaration should define:

```text
name
label
action
input bindings
rendering hints
evidence requirements
```

Interaction declarations live inside pages, regions, or reusable surface fragments.

### 3. Input binding

Inputs may come from:

- route parameters
- content metadata
- user-provided fields
- selected rows or items
- ambient surface context
- explicit constants

Input binding should be typed and validated before rendering.

### 4. Evidence

Evidence requirements should be declared as part of an interaction boundary.

Potential evidence fields:

```text
surface
page
route
user or actor
input values
context
decision
timestamp
result
```

The initial implementation may only model evidence structurally.

## Validation rules

Pallay should reject or warn on:

- interaction references unknown action
- action input missing
- input type mismatch
- duplicate interaction name in a scope
- route parameter referenced outside route scope
- evidence field references unknown value

Runtime authorization and policy evaluation are out of scope for this RFC.

## Open questions

- Should actions be declared globally or scoped to surfaces?
- Should interactions be reusable across pages?
- Should rendering hints be standardized or renderer-specific?
- Should evidence be required for all actions or only selected action kinds?
- How should action results flow back into surfaces?
- When should action syntax become implementation scope?

## Decision

Pallay should eventually support interaction and action syntax centered on:

```text
action
interaction
typed inputs
input binding
evidence requirements
```

This should remain behind static content and page artifact work. The initial implementation should not require action execution.
