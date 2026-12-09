# Verification record — 9 December 2026

## Automated checks

- TypeScript strict typecheck: passed.
- 22 tests in `tests/core.test.ts` and `tests/stream.test.ts`: passed.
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
- Initial deployed environment has no model key.

## Live AI

- Local real-model flow: NOT VERIFIED — missing model credential.
- Deployed real-model flow: NOT VERIFIED — missing model credential.
- Normal-event, tight-budget and scenario output quality from a real model: NOT VERIFIED.

## Submission

- GitHub repository created at 11:07:01 IST on event day.
- Public repository content and latest deployment: check after final publication.
- LinkedIn draft prepared, not published.
- Official submission form not obtained or submitted.
- Organiser social-copy document read through Drive. LinkedIn image template visually inspected in Chrome; it is a wide event/profile banner.
- Tutorial opened and partially inspected in Chrome (opening and approximately 2:25–2:31 of 2:47). The inspected segments show folder/Antigravity setup. No submission form was recovered. This was not a complete video review.

Do not describe this as a completed hackathon submission until the live model and remaining submission steps are verified.
