# TrioPlan — Project overview

**Title:** TrioPlan — Plan. Challenge. Refine.

**Short description:** Three AI agents turn an event brief into a schedule, itemised budget and actionable checklist, challenge weaknesses and request bounded repairs. Deterministic checks verify represented budget and scheduling rules.

**Live URL:** https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site

**Repository:** https://github.com/visheshgupta0404/trioplan-promptwars

## Problem

Student and community organisers must coordinate limited budgets, activities and preparation tasks. A convincing AI draft can still contain arithmetic errors, conflicts and unsupported assumptions.

## Solution

Mastermind decomposes the brief; Workhorse creates the plan; Devil’s Advocate reviews practical weaknesses and validator findings. Workhorse makes one repair attempt when needed. Code independently checks the final result. The interface separates objective checks, contextual review and user confirmations.

## Technical implementation

One TypeScript Worker serves the embedded browser client and same-origin streaming endpoint. Zod validates inputs and model output. Budget calculations use integer paise. Distinct prompts and JSON handoffs implement the runtime agents. Live credentials remain server-side. Scenario generation retains the original plan and compares sections.

## Innovation and trade-off

The visible evidence trail connects findings to plan items, exposes initial code failures, preserves unresolved assumptions and allows constraint changes. A bounded pipeline limits latency and cost. Contextual fixes are not independently certified after repair; the app says so explicitly. No vendor availability or local market prices are verified.

## Creator

Vishesh Gupta
