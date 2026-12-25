---
name: Code Refactor
description: Refactor TypeScript/React code safely in small steps while preserving behaviour and keeping verification green.
---

# Code Refactor

Use this skill for cleanup, extracting utilities, renaming and reducing duplication.

## Principles

- **Behaviour first:** refactors must not change user-visible behaviour unless explicitly requested.
- **Small steps:** one coherent change at a time, verify after each step.
- **Tests as a safety net:** ensure affected logic has tests before/after; add regression tests if missing.
- **Follow existing patterns:** `cn()` for classes, UI primitives, `describeError` for errors, repository layer in `src/lib/api/*`.

## Workflow

1. Read the target files and their call sites (`grep` for exports/imports).
2. Identify duplication, overly long components, unclear names or type gaps.
3. Make the smallest safe edit. Preserve public exports or update all call sites.
4. Run:
   ```bash
   npm run verify
   ```
5. Summarize what moved/changed and confirm no behaviour change.

## High-value refactor targets

- Duplicated date/format logic → `src/lib/locale.ts`.
- Duplicated validation → `src/lib/schemas.ts`.
- Repeated data mapping → helpers in `src/lib/api/*` or `src/data/helpers.ts`.
- Functions named like hooks that are not hooks (e.g. `useDemoAccount`) → rename to avoid React Hooks lint false positives.

## Guardrails

- Never combine a large refactor with a feature change in the same step.
- Don't remove exports or files without checking all references.
- Don't suppress lint/type errors to force a pass.
