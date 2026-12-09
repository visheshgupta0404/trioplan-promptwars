# Development prompt record

The participant supplied a detailed build brief in this chat on 9 December 2026. It requested a solo event-planning app named TrioPlan, distinct Mastermind/Workhorse/Devil’s Advocate roles, deterministic validation, bounded repair, a light interface, scenario revisions, testing, deployment and submission drafts. It prohibited fabricated evidence and unnecessary features.

This file is a summary of that actual instruction, not a verbatim transcript or a fabricated iteration log. No unsupported prompt counts or development timestamps are claimed.

## Runtime prompts

The executable source of truth is `src/prompts.ts`. The build generates readable copies in `prompts/` from those exact strings. Role context is provided as JSON; runtime schemas in `src/domain.ts` are supplied to the model provider.

Prompt design:
- Role: a single explicit responsibility per stage.
- Context: user brief, exact reserve, prior tasks and relevant findings.
- Constraints: preserve user inputs, use paise, label estimates, no tools or external actions.
- Output: schema-validated JSON with stable IDs and bounded section lengths.
- Repair: specific findings and code failures, one attempt, final deterministic revalidation.

Code validation is separate from prompt instructions. The system does not trust model arithmetic or a claimed fix. Contextual findings after revision remain labelled unverified because the default pipeline does not spend another model call on a second critic review.

## Development tools and originality

Codex generated the application source during this session. Standard packages: TypeScript, Zod, esbuild, tsx and Node types. Sites tooling supplied hosting setup and publication helpers; its placeholder application and shell build script were removed and replaced by the custom application. No pre-existing event-planner application or competitor code was imported. Organisers have final authority over eligibility interpretation.
