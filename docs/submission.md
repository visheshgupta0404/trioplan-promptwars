# Submission package

**Title:** TrioPlan — Plan. Challenge. Refine.

**Short description:** Three AI agents turn an event brief into a schedule, itemised budget and actionable checklist, challenge weaknesses and request bounded repairs. Deterministic checks verify represented budget and scheduling rules.

**Live URL:** https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site

**Repository:** https://github.com/visheshgupta0404/trioplan-promptwars

**LinkedIn URL:** PENDING — user must review and publish docs/linkedin-draft.md.

**Official form URL:** UNVERIFIED — obtain from official WhatsApp group or Hack2skill event page/tutorial.

## Problem

Student and community organisers must coordinate limited budgets, activities and preparation tasks. A convincing AI draft can still contain arithmetic errors, conflicts and unsupported assumptions.

## Solution

Mastermind decomposes the brief; Workhorse creates the plan; Devil’s Advocate reviews practical weaknesses and validator findings. Workhorse makes one repair attempt when needed. Code independently checks the final result. The interface separates objective checks, contextual review and user confirmations.

## Technical implementation

One TypeScript Worker serves the embedded browser client and same-origin streaming endpoint. Zod validates inputs and model output. Budget calculations use integer paise. Distinct prompts and JSON handoffs implement the runtime agents. Live credentials remain server-side. Scenario generation retains the original plan and compares sections.

## Innovation and trade-off

The visible evidence trail connects findings to plan items, exposes initial code failures, preserves unresolved assumptions and allows constraint changes. A bounded pipeline limits latency and cost. Contextual fixes are not independently certified after repair; the app says so explicitly. No vendor availability or local market prices are verified.

## Evidence

See docs/verification.md for the exact completed checks. Do not claim real-model success until it has been observed. The sample is hand-authored, makes zero model calls and is explicitly labelled.

## Final checklist

- [x] Configure the supplied key as a server-side secret and verify live generation locally and publicly.
- [x] Exercise normal, tight-budget, more-guests and reduced-budget briefs with the real model. Preserve and disclose remaining warnings.
- [x] Verify repository and deployment are publicly accessible.
- [ ] Verify the LinkedIn post is public after publication.
- [x] Inspect official social-copy document and LinkedIn banner.
- [ ] Review any remaining tutorial instructions relevant to submission; only selected setup segments have been inspected.
- [ ] Publish LinkedIn post with correct mentions and required hashtags.
- [ ] Obtain and complete the official form before the deadline.
- [ ] Save the submission confirmation.
- [ ] Do not claim eligibility or submission completion without confirmation.

## Timing discrepancy

The participant-supplied kickoff message says 9:00 AM release and 2:00 PM IST closing on 9 December 2026. Devpost continued to state 10:30 AM–2:30 PM when reviewed. Work to the earlier 2:00 PM deadline; target 1:45 PM submission. The GitHub repository was created at 05:37:01 UTC / 11:07:01 IST on 9 December 2026, after both published release times. No history was backdated.

## Official references

- https://promptwarsxsyntaxsquad.devpost.com/
- https://promptwarsxsyntaxsquad.devpost.com/rules
- https://promptwarsxsyntaxsquad.devpost.com/details/dates
- https://promptwarsxsyntaxsquad.devpost.com/updates
