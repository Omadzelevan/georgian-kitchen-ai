---
name: Unit Tests
description: Write focused Vitest tests for pure logic and DOM utilities, including edge cases and regression coverage.
---

# Unit Tests

Use this skill when adding or fixing tests for `src/lib/*` or other pure modules.

## Conventions

- Colocate tests next to the module: `src/lib/foo.ts` → `src/lib/foo.test.ts`.
- Vitest runs in Node by default (see `vitest.config.ts`).
- For DOM-dependent helpers (clipboard, downloads, FileReader), add the docblock at the top of the test file:
  ```ts
  // @vitest-environment jsdom
  ```
- Use the `@/` alias for imports from `src`.
- Prefer `it.each` for table-driven edge cases.

## Workflow

1. Read the module and identify its contract: inputs, outputs, error/fallback behaviour.
2. Cover:
   - happy path;
   - boundaries (0, negatives, max, empty strings, missing keys);
   - invalid/non-finite inputs (`NaN`, `Infinity`);
   - i18n variants (`ka` / `en`) where relevant;
   - deterministic outputs and immutability.
3. Add the test file or extend the existing one.
4. Run:
   ```bash
   npm run test:coverage
   npm run typecheck
   ```
5. Inspect uncovered lines and branches in the coverage table; add tests only for meaningful behaviour.

## Guardrails

- Test behaviour through public exports, not private implementation details.
- Do not snapshot large objects unless the shape is genuinely stable and meaningful.
- Do not reduce coverage thresholds.
- When a test reveals a real bug, fix the source and keep the regression test.
