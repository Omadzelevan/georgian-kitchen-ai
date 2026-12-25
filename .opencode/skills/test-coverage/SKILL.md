---
name: Test Coverage
description: Run coverage, explain the report, find meaningful gaps and enforce the project thresholds.
---

# Test Coverage

Use this skill for coverage audits and before merging test changes.

## Commands

```bash
npm run test:coverage
```

Reporters: text (terminal), HTML (`coverage/index.html`), lcov (`coverage/lcov.info`).

Thresholds in `vitest.config.ts` apply to the pure-logic include list:

- statements ≥ 90%
- branches ≥ 85%
- functions ≥ 80%
- lines ≥ 90%

## Workflow

1. Run `npm run test:coverage` and read the table.
2. For each file below threshold or with uncovered lines, open the module and decide whether the gap is:
   - **meaningful** — error path, edge case, locale branch → add tests;
   - **unreachable / environment-specific** → document why and consider adjusting the include list or threshold, never silently.
3. Common gaps to check:
   - fallback branches in locale/date formatting (`Intl` catch paths);
   - malformed input handling in parsing/normalisation;
   - empty collections and optional fields in schema validation;
   - DOM fallbacks (clipboard fallback, failed execCommand).
4. Re-run coverage until thresholds pass.
5. Report totals and remaining known gaps.

## Guardrails

- Do not write meaningless tests solely to hit a number (e.g. asserting `true`).
- Do not lower thresholds without a documented reason in the PR/commit description.
