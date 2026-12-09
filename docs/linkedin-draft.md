# LinkedIn draft — review and publish manually

Replace organisation placeholders using LinkedIn’s actual mention picker. Review the official social template before publishing; it was not accessible through the research tool. Update testing claims if live verification becomes available.

---

An event plan can look complete while hiding an overspend, a room clash or a forgotten preparation task.

For PromptWars × Syntax Squad, I built **TrioPlan**, an AI event planner with three distinct roles:

• Mastermind defines the tasks and constraints.
• Workhorse builds the schedule, budget and checklist.
• Devil’s Advocate challenges the plan and requests repairs.

TrioPlan also uses deterministic code to check budget arithmetic, contingency allocation, event timings and represented resource conflicts. It keeps estimates and assumptions visible, with a bounded repair loop and scenario controls for changing the guest count or budget.

Built with TypeScript, Zod and a lightweight Worker application, using Codex for development. The model integration supports server-side Gemini or an explicitly configured compatible provider.

Current verification: automated tests, production build, browser sample flow and mobile layout. Live AI verification is pending model configuration; the hand-authored preview is clearly labelled.

Try it: https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site
Source and prompts: https://github.com/visheshgupta0404/trioplan-promptwars

Thanks [MENTION SYNTAX SQUAD] and [MENTION HACK2SKILL] for the challenge.

#PromptWars #SyntaxSquad #VibeCoding #BuildWithAI #Hack2skill
