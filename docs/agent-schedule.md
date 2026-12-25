# Agent Execution Schedule

All times are **Asia/Tbilisi (UTC+4)** unless stated otherwise. Scheduled work is intentionally **report/review-first**; unattended runs must not push, deploy or make large refactors.

## Weekly cadence

| Day | Time | Agent | Skill / Task | Type |
| --- | --- | --- | --- | --- |
| Monday | 09:00 | **Tester** | Run `npm run test:coverage`, check thresholds and report flaky/failed tests. | Deterministic shell check |
| Tuesday | 10:00 | **Designer** | Design-token & accessibility drift review (`design-tokens`, `accessibility-review`). | Review-only prompt |
| Wednesday | 10:00 | **Developer** | Dependency/type-safety audit (`type-safety`); report outdated or risky packages. | Review-only prompt |
| Thursday | 14:00 | **Tester** | Identify untested branches/functions and propose next `unit-tests` targets. | Review-only prompt |
| Friday | 10:00 | **Developer** | Refactor/cleanup proposal (`code-refactor`) based on lint warnings and duplication. | Proposal-only prompt |
| Friday | 16:00 | **All** | Weekly review: compare results, update `docs/improvement-plan.md` checkboxes. | Manual / prompt |

## Phase gates

| Phase | Gate | Owner | Trigger |
| --- | --- | --- | --- |
| Phase 1 start | Playwright + axe installed, first critical-path E2E green | Tester | Manual kick-off |
| Phase 1 exit | 5 critical flows covered; no critical axe violations; Lighthouse budget met | Tester + Designer | Manual review |
| Phase 2 start | Supabase test strategy approved | Developer | Manual review |
| Release | `npm run verify` green + CI green + changelog updated | Developer | Every PR / merge |

## Automation

A deterministic weekly verification job is registered in OpenCode automation:

- **Name:** `GK weekly verify` — runs `typecheck → lint → test:coverage → build` every Monday at 09:00 Asia/Tbilisi.
- It only checks and reports; it does not modify files, commit or deploy.

The Designer/Tester/Developer rows in the weekly table are recommended review cadences; trigger them manually as subagent sessions (or add read-only prompt automations later once the team approves). To add or inspect scheduled jobs, use the OpenCode automation list. Keep review prompts **read-only** unless a human explicitly approves edits.

## Escalation rules

- A failed scheduled test must produce a short report with the failing command and first error lines.
- Designer/Tester/Developer scheduled prompts must not change files automatically; they propose changes in their report.
- Any agent that needs secrets (`.env.local`, `GEMINI_API_KEY`, Supabase keys) must stop and ask the human.
