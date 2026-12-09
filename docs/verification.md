# Verification record — 9 December 2026

## Automated checks

- TypeScript strict typecheck: passed.
- 33 tests in `tests/core.test.ts`, `tests/practical.test.ts` and `tests/stream.test.ts`: passed.
- Production build: passed.
- Built Worker ESM export validation: passed.
- Full dependency audit after the esbuild update: zero reported vulnerabilities.

Tests use hand-authored fixtures and mocked provider responses. They prove represented validation/orchestration behaviour, not live model quality.

Covered: invalid input, arithmetic, quantities, reserve duplication, total and budget limit, exclusive resource clashes, valid parallel activities, schedule window/dependencies, duplicate IDs, dangling critic references, scenario brief preservation, repair success/failure, ineffective repairs, contextual status, invalid JSON, bounded provider retries and API configuration/origin errors.

## Browser checks — local Chrome

- Initial light interface rendered.
- Labelled sample loaded with ₹16,500 expenses, ₹2,000 reserve, ₹1,500 balance and 9/9 code checks.
- Checklist completion persisted after reload.
- Scenario attempt without a key displayed a clear configuration error and preserved the sample.
- Mobile viewport checked; document scroll width matched viewport width, with no horizontal page overflow.
- An initial script-embedding bug was found in browser QA and fixed using literal replacement callbacks in the build step.

## Deployment

- First Sites deployment succeeded at 05:36:42 UTC / 11:06:42 IST.
- Public URL: https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site
- Audience configured as public.
- Public Chrome check: homepage and sample loaded successfully without a sign-in gate. Sample showed the expected totals and 9/9 checks.
- Initial deployment had no model key. The supplied key was subsequently configured as a redacted server-side secret; health now reports configured=true. No key is committed to Git or embedded in client assets.

## Live AI

- Model: gemini-3.5-flash-lite, confirmed available via the authenticated model-list endpoint. No billing settings were changed. A trial of gemini-3.8-flash timed out; it was not selected for production.
- Local normal workshop: completed in 24.988 seconds, 4 actual requests, 9,084 provider-reported tokens. The initial plan put setup before 10:00; code and critic identified it, Workhorse revised it, and final checks passed 9/9.
- Deployed normal workshop: completed in 16.548 seconds, 3 actual requests, 5,095 reported tokens, 9/9 final checks. Two contextual confirmation findings remained; no actionable repair was needed.
- Local reduced-budget scenario (₹16,000, 80 guests): completed in 20.260 seconds, 5 actual requests including a transient retry, 9,177 reported tokens, 9/9 final checks after repair.
- Deployed reduced-budget scenario: completed in 18.443 seconds, 5 actual requests, 8,464 reported tokens, 9/9 checks after repair. Calculated expenses plus reserve were ₹15,000 against a ₹16,000 limit.
- Local more-guests scenario (100 guests): completed in 25.099 seconds, 4 requests, 9,103 reported tokens. Final checks passed 8/9; one event-window defect remained visible after repair.
- Local tight budget (₹2,000, 150 guests): completed in 14.754 seconds, 4 requests, 9,639 reported tokens. Final checks passed 7/9; a declared-total error and substantial budget overrun remained visibly flagged. Generated prose also overstated affordability. The UI was corrected to lead with deterministic failures instead of the model summary whenever code checks fail; the raw draft summary remains under a Not validated disclosure. This is a limitation, not a successful feasible plan.
- Early live calls exposed provider schema-complexity rejection and unreliable `const` enforcement. The provider grammar was simplified and constants converted to enums while retaining strict local validation; a regression test covers this translation.
- Provider errors remain possible. The system rejects invalid results, preserves previous plans and never silently substitutes a sample.
- Public browser showed Live AI connected. A subsequent live-form automation attempt timed out and the browser debugger detached; final live result rendering was not fully reverified through browser automation. Real deployed API streaming was verified independently. Earlier sample rendering, persistence and mobile checks passed.

## Practical-feature revision

- Past dates rejected by the runtime brief schema and direct API before model calls; today is allowed using Asia/Kolkata. The server renders the picker minimum, and the browser refreshes it on focus.
- Structural validation is separate for saved briefs so historical plans can still be opened.
- Tests cover budget overrides, known zero costs, partial coverage of expense lines, forecast shortfalls, stale quote/owner invalidation, task-date status, calendar UTC conversion, completed/overdue exclusion, ICS text escaping and UTF-8 line folding.
- Local Chrome: observed minimum 2026-12-09 and rangeUnderflow=true for 2026-12-08.
- Local Chrome: changed refreshment quote to ₹120, entered ₹7,000 as the final actual total, confirmed the quote and assigned Event coordinator to a task. Forecast including reserve became ₹17,500 with ₹2,500 balance. Values and confirmations survived reload.
- Done filter displayed only the completed task. Calendar action showed 14 entries exported and one completed deadline excluded. Calendar import into a third-party account was not performed.
- Mobile cost-tracking section: viewport and document width both 375 CSS pixels; no horizontal page overflow.
- Organiser edits remain separate from model review evidence and are stored locally. Stale costs/owners are retained only for unchanged items after a scenario; restoring the original restores its saved tracking snapshot.

## Event form and layout revision

- Added 53 event choices grouped by education/campus, business, celebrations, culture, community, sports/wellness and online/hybrid, plus Other / custom event. Existing custom event names remain supported.
- Total-budget plus/minus controls and ArrowUp/ArrowDown change the value by ₹500 without restricting manually entered exact amounts. Native budget spinners are hidden and accidental mouse-wheel changes prevented.
- Replaced the long results page with five tabs and grouped the brief into Event essentials and Budget & timing. Updated the light theme, typography, spacing, controls and card hierarchy.
- Local Chrome observed ₹20,000 → ₹20,500 with the increase button; decrease then ArrowUp returned to ₹20,500. Custom event input became required and valid after entering Community makers showcase; choosing Birthday party disabled and hid that custom field.
- Local Chrome confirmed Birthday party selected, Budget & costs active, and budget/tracking panels visible while Schedule was hidden.
- A later combined keyboard-tab/link test was interrupted by the browser automation connection. Complete keyboard and cross-tab link behaviour was not reverified through browser automation; handlers are implemented and typechecked.

## Submission checklist status

- GitHub repository created at 11:07:01 IST on event day.
- Public repository content and latest deployment: check after final publication.
- LinkedIn draft prepared, not published.
- Official submission form not obtained or submitted.
- Organiser social-copy document read through Drive. LinkedIn image template visually inspected in Chrome; it is a wide event/profile banner.
- Tutorial opened and partially inspected in Chrome (opening and approximately 2:25–2:31 of 2:47). The inspected segments show folder/Antigravity setup. No submission form was recovered. This was not a complete video review.

Do not describe this as a completed hackathon submission until the live model and remaining submission steps are verified.
