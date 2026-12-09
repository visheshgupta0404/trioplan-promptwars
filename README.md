# TrioPlan

**Three AI agents build your event plan, challenge its weaknesses and revise it when constraints change.**

[Open the deployed app](https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site) · [Source code](https://github.com/visheshgupta0404/trioplan-promptwars) · [Demo script](docs/demo-script.md) · [Submission checklist](docs/submission.md)

> Deployment is public and live Gemini inference is configured server-side. A real deployed workshop request completed with 9/9 code checks. The separate labelled sample is hand-authored and makes zero AI calls. See [verification](docs/verification.md) for measured results and remaining limits.

## The problem

A student organiser needs a schedule, a budget and a checklist. A single convincing AI draft may still hide incorrect totals, conflicting resource use or unverified assumptions. TrioPlan makes the review process visible and checks represented rules with code.

## What it does

- Takes event type, date, INR budget and guest count, with visible time, duration, reserve and optional context.
- Offers 53 common event types in seven categories, plus a custom event field. Budget buttons and keyboard arrows adjust by ₹500; an exact amount can still be typed.
- Organises results into Schedule, Budget & costs, Tasks, Review, and Scenarios & export tabs with keyboard navigation and linked findings.
- Runs three distinct AI roles with schema-validated JSON handoffs.
- Makes one bounded repair attempt when actionable findings or code failures exist.
- Independently checks budget arithmetic, guest quantities, reserve accounting, declared totals, budget limits, schedule windows, exclusive resources, dependencies and unique IDs.
- Separates code checks, contextual AI review and organiser confirmation.
- Supports 25% more guests and 20% less budget scenarios, preserving the original and showing section differences.
- Provides a checklist with suggested owners and due dates, local browser persistence, JSON export and print styling.
- Labels samples, estimates, unresolved findings and provider errors honestly.
- Rejects past event dates in the picker and API using India Standard Time; existing past plans remain viewable as archives.
- Adds a separate **Plan to reality** budget: editable supplier unit quotes, organiser-confirmed quote status, final paid totals and a forecast including the contingency reserve. Unpaid/part-paid lines remain estimated.
- Lets organisers assign task owners, filter overdue/today/open/completed work and track their own assumption confirmations. Tracking stays in the current browser and JSON export.
- Downloads an `.ics` calendar containing sessions and future unfinished task deadlines, with correct IST-to-UTC conversion. Import manually into your calendar; no invitations or accounts are connected.

## How the agents cooperate

```mermaid
flowchart TD
  A[Event brief] --> M[Mastermind: tasks and constraints]
  M --> W[Workhorse: event plan]
  W --> V[Deterministic checks]
  V --> D[Devil's Advocate: contextual review]
  D --> Q{Actionable findings?}
  Q -->|Yes| R[Workhorse: one repair attempt]
  Q -->|No| F[Final deterministic checks]
  R --> F
  F --> O[Plan, evidence and assumptions]
```

Mastermind returns tasks and acceptance checks. Workhorse creates schedule, budget and checklist items with stable IDs. Devil’s Advocate references those IDs and requests specific corrections. A repair uses the current plan, critic findings and code failures; the final plan is independently revalidated.

The same configured model serves all roles through separate calls. This is sequential role orchestration, not three independent model providers. The default pipeline uses three logical model calls, or four when repair is needed. One transient retry per call is permitted; actual request counts are reported.

Contextual fixes are not independently re-reviewed by a second critic call. Their status remains explicitly unverified after revision. A claimed fix is never treated as external confirmation.

## Stack and structure

TypeScript, Zod, esbuild and a lightweight browser client. One Worker serves HTML and the streaming API; no database, login, agent framework or frontend framework is required. The HTTP provider adapter is intentionally small and supports Gemini plus explicitly configured OpenAI-compatible endpoints.

```text
src/domain.ts        schemas, money/time helpers, deterministic checks
src/prompts.ts       exact runtime prompts
src/provider.ts      server-only model requests, timeouts and bounded retries
src/orchestrator.ts  role handoffs and repair loop
src/worker.ts        API, streaming and request controls
src/client.ts        form, results, persistence and scenarios
src/execution.ts     organiser quotes, paid totals and tracking reconciliation
src/execution-ui.ts  local execution budget view
src/calendar.ts      standards-based calendar export
src/sample.ts        explicitly labelled hand-authored preview
tests/core.test.ts   repeatable synthetic tests
prompts/             readable exported runtime prompts
docs/                demo, drafts, verification and submission materials
```

## Run locally

Requires Node.js 22+ and npm. Tested on Node.js 24 on Windows.

```sh
npm ci
```

Copy `.env.example` to `.env` and configure a model available on your account. Do not commit `.env`.

```dotenv
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=your_available_structured_output_model
```

Alternatively configure all three compatible-provider values: `AI_API_KEY`, `AI_BASE_URL` (HTTPS API base, generally ending in `/v1`) and `AI_MODEL`. Gemini takes precedence when its key is present. There is no automatic provider fallback.

```sh
npm run dev
```

Open http://localhost:4173. The dev command builds once; restart it after source edits. A missing key leaves the sample available and returns a clear 503 for live planning.

## Check and build

```sh
npm run typecheck
npm test
npm run build
npm run validate
npm audit
```

Build output: `dist/server/index.js` and `dist/.openai/hosting.json`. The Worker embeds client assets and exports `default.fetch(request, env)`. Do not expose `.env` through static hosting.

For another Worker-compatible host, supply runtime environment variables and deploy the generated module using that host’s configuration. `.openai/hosting.json` contains the identity of this specific Sites deployment; do not reuse it to overwrite the original Site.

## Prompt craft

See [runtime prompts](prompts/mastermind.txt), [Workhorse](prompts/workhorse.txt), [critic](prompts/critic.txt), [repair](prompts/repair.txt) and [development prompt record](docs/development-prompts.md).

Each prompt specifies role, context, constraints and output format. Code supplies the exact reserve, date/time context, prior outputs and runtime JSON schema. User free text is treated as untrusted event data. Responses are parsed and validated before use. The app requests concise decisions and findings, not hidden reasoning.

The provider receives a compact schema with types, required fields and enum values. Detailed length, pattern and numeric constraints remain enforced by Zod after generation; sending every bound caused an observed provider grammar-complexity rejection. Constant values are represented as single-value enums because the provider did not consistently enforce JSON Schema `const` in live testing.

## Security and data

- Model keys stay server-side; `.env` is ignored.
- Briefs are sent to the configured model service. Avoid personal or sensitive information. Provider terms and free-tier data-use policies apply.
- Plan content may be saved in this browser’s local storage. Clear saved plan removes this app’s local saved result.
- Owner names, actual spending and organiser confirmations are local tracking data. They are included in your JSON/calendar exports as applicable, but are not sent to the AI by editing these fields. Review exported files before sharing.
- No automatic bookings, purchases, emails or external tool execution.
- Request bodies are limited to 12 KB; same-origin browser requests are enforced.
- In-memory per-IP concurrency and request limits are best-effort per Worker isolate, not a global quota or strong abuse boundary.
- Public inference endpoints can consume provider quota; use a capped free-quota account and host-level controls as appropriate.

## Limits and trade-offs

- Estimated prices and assumed availability require confirmation. This app does not query live vendors or certify event safety.
- Resource checks only cover explicitly represented resource names; differently named references to the same real room may evade detection.
- Model calls may fail or exceed free quota. The app preserves previous successful plans and never silently substitutes a sample.
- One-day events only; overnight scheduling is intentionally rejected.
- Contextual findings after repair remain unverified. Code checks do not prove real-world feasibility.
- Completion is retained for unchanged checklist items in scenarios; changed or removed items lose their completed state.
- No authentication, payments, booking integrations or database.
- Execution tracking is local to one browser, not collaborative or synced. Store only settled final line totals in the actual-cost field; partial-payment/deposit accounting is not implemented.
- Manual quote/owner/confirmation edits do not receive a new AI review. The original reviewed plan remains distinct from organiser tracking.

## Competition and attribution

Built for the supplied “The Agent Trio (AI Event Planner)” brief for PromptWars × Syntax Squad. Development used Codex, standard open-source packages and Sites hosting tools. The placeholder hosting example was removed; the event-planner source was written in this session. See [submission notes](docs/submission.md) for timing discrepancies and repository creation evidence. Eligibility and judging decisions belong to the organisers.
