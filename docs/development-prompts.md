# Prompt design

TrioPlan uses distinct planning, execution and review roles, deterministic validation and a bounded repair cycle.

## Runtime prompts

The executable source of truth is `src/prompts.ts`. The build generates readable copies in `prompts/` from those exact strings. Role context is provided as JSON; runtime schemas in `src/domain.ts` are supplied to the model provider.

Prompt design:
- Role: a single explicit responsibility per stage.
- Context: user brief, exact reserve, prior tasks and relevant findings.
- Constraints: preserve user inputs, use paise, label estimates, no tools or external actions.
- Output: schema-validated JSON with stable IDs and bounded section lengths.
- Repair: specific findings and code failures, one attempt, final deterministic revalidation.

Code validation is separate from prompt instructions. The system does not trust model arithmetic or a claimed fix. Contextual findings after revision remain labelled unverified because the default pipeline does not spend another model call on a second critic review.

