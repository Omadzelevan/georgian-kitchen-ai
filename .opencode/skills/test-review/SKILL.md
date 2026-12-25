---
name: Test Review
description: Review a test suite or PR for flakiness, weak assertions, missing edge cases and maintenance risks.
---

# Test Review

Use this skill when asked to review tests or verify that a change is properly covered.

## Review checklist

- [ ] Does each test assert observable behaviour (not implementation details)?
- [ ] Are edge cases covered: empty input, invalid values, boundaries, non-finite numbers, locale differences?
- [ ] Is the test deterministic (no unbounded timeouts, real network, time or random dependencies)?
- [ ] Are mocks minimal and restored between tests (`vi.restoreAllMocks`, `vi.unstubAllGlobals`)?
- [ ] Are DOM tests using `@vitest-environment jsdom` only where needed?
- [ ] Would the test fail if the feature were broken? (Mentally mutate the implementation and check.)
- [ ] Does the test name describe the expected behaviour?
- [ ] Are regression tests added for every bug fix?
- [ ] Are coverage thresholds still enforced and passing?
- [ ] Any skipped tests (`.skip`) or only-tests (`.only`) left behind?

## Workflow

1. Read the diff and the related source module.
2. Run `npm run test:coverage` if the environment allows.
3. List findings in severity order with file and line references.
4. Suggest concrete missing test cases rather than vague feedback.
