# LinkedIn draft — review and publish manually

Replace organisation placeholders using LinkedIn’s actual mention picker. The official LinkedIn artwork was inspected in Drive: it is a wide event banner with Google for Developers/Hack2skill branding and a profile-picture area. Use the organiser-provided artwork as appropriate; do not represent it as an application screenshot. Update testing claims if live verification becomes available.

Official artwork: https://drive.google.com/file/d/1VOdHQUGdGhMynoyxUxkcqwPOvMUZdBA-/view

The organiser’s `bio and hashtags.docx` was read through the Drive connector. Its LinkedIn copy describes the online solo vibe-coding event; the draft below adapts the event framing to the actual project rather than copying promotional promises. Use the kickoff message’s required five hashtags, with extra organiser hashtags optional.

---

An event plan can look complete while hiding an overspend, a room clash or a forgotten preparation task.

For PromptWars × Syntax Squad, I built **TrioPlan**, an AI event planner with three distinct roles:

• Mastermind defines the tasks and constraints.
• Workhorse builds the schedule, budget and checklist.
• Devil’s Advocate challenges the plan and requests repairs.

TrioPlan also uses deterministic code to check budget arithmetic, contingency allocation, event timings and represented resource conflicts. It keeps estimates and assumptions visible, with a bounded repair loop and scenario controls for changing the guest count or budget.

Built with TypeScript, Zod and a lightweight Worker application, using Codex for development. The model integration supports server-side Gemini or an explicitly configured compatible provider.

To make the plan useful beyond generation, I added editable supplier quotes, final-spend tracking, task owners and deadline filters, organiser assumption confirmations and calendar export. Local tracking stays distinct from the AI review evidence.

Verified: 33 automated tests, production build, browser tracking flow and mobile layout, plus real local and deployed AI requests. A deployed workshop plan completed with 9/9 code checks; a local run caught and repaired an event-window violation. The hand-authored preview is separately labelled. Some difficult plans retain explicit warnings after the bounded repair attempt.

Try it: https://trioplan-promptwars-vishesh.curlychant8.chatgpt.site
Source and prompts: https://github.com/visheshgupta0404/trioplan-promptwars

Thanks [MENTION SYNTAX SQUAD] and [MENTION HACK2SKILL] for the challenge.

#PromptWars #SyntaxSquad #VibeCoding #BuildWithAI #Hack2skill
