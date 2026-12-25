# Georgian Kitchen AI — Improvement Plan

> Started: 2026-12-26. Owner: project team (Developer, Tester, Designer agents).

## 1. What can be improved

| Area | Baseline before this plan | Target |
| --- | --- | --- |
| **Dependency/tool health** | `node_modules` from Windows had no Linux native binaries; `vitest`/`tsc` failed with permission/native errors. | Reproducible Linux/macOS/Windows install; CI on Ubuntu. |
| **Code quality** | Strict TypeScript and build passed, but no linter. | ESLint 9 flat config with TypeScript + React Hooks rules. |
| **Testing** | 2 test files, 30 tests (scaling, ingredient matching). | Broad unit suite with coverage gates; E2E tests next. |
| **Design system** | Tokens embedded in `tailwind.config.ts`, no written guidelines. | `design-tokens.json` as single source + `docs/design-system.md`. |
| **CI/CD** | No automated pipeline. | GitHub Actions running lint, typecheck, coverage and build. |
| **Documentation** | Long README, no contributor guide or changelog. | README + `CONTRIBUTING.md` + `CHANGELOG.md` + `docs/architecture.md`. |
| **Agent workflow** | None in the repository. | Project agents (Designer, Tester, Developer), reusable skills, schedule. |
| **Accessibility / visual QA** | Manual only. | Accessibility checklist + Playwright/axe checks (next phase). |
| **Performance** | Route-level code splitting already present; no budget. | Lighthouse CI budget and bundle analysis (next phase). |
| **Backend/RLS** | SQL and Edge Functions not covered by automated tests. | Supabase/RLS/Edge Function integration tests where environment allows. |

## 2. Phases

### Phase 0 — Foundation (DONE)

- [x] Fix native optional dependencies on Linux (`@rollup/rollup-linux-x64-gnu`, `@esbuild/linux-x64`) and executable bits in `node_modules/.bin`.
- [x] Add ESLint 9 flat config and `npm run lint`.
- [x] Add `@vitest/coverage-v8`, coverage include list and thresholds (`npm run test:coverage`).
- [x] Expand tests from 30 to 126+ covering errors, video parsing, locale formatting, utils (Node + jsdom), Zod schemas and shopping-list generation.
- [x] Fix bugs found by tests: non-finite values in `formatClock`/`formatDuration`; rename `useDemoAccount` to `signInDemoAccount`; remove stale lint suppression.
- [x] Add `npm run verify` composite gate.
- [x] Add `.github/workflows/ci.yml` (Node 20: lint → typecheck → test:coverage → build, upload coverage artifact).
- [x] Extract `design-tokens.json` and consume it from `tailwind.config.ts`.
- [x] Write `docs/design-system.md`, `docs/architecture.md`, `CONTRIBUTING.md`, `CHANGELOG.md`.
- [x] Add project agents and skills under `.opencode/`.
- [x] Define schedule in `docs/agent-schedule.md`.

### Phase 1 — Frontend quality (NEXT)

1. **End-to-end tests** — add Playwright for critical flows:
   - home → recipes → filters → recipe detail;
   - servings scaling on recipe detail;
   - login with demo account → favorites → shopping list;
   - AI Chef Mode A ingredient matching;
   - admin recipe editor draft/publish validation.
2. **Accessibility automation** — run `@axe-core/playwright` on key routes in both `ka` and `en`; fix violations.
3. **Visual regression** — add Storybook (or Playwright screenshots) for `src/components/ui/*` in both locales.
4. **Performance budget** — Lighthouse CI on `/`, `/recipes`, `/recipes/:slug`; review the large `charts` (Recharts) and `supabase` chunks.
5. **i18n completeness test** — assert `ka.ts` and `en.ts` have the same keys.

### Phase 2 — Backend and data confidence (LATER)

1. Add SQL/RLS tests for Supabase migrations (pgTAP or integration project).
2. Unit-test `supabase/functions/_shared/ai-core.ts` with Deno or Vitest-compatible harness.
3. Add repository contract tests for `src/lib/api/*` (mock Supabase client vs demo store).
4. Structured client error logging and monitoring hook.

### Phase 3 — Content and growth (LATER)

1. Dynamic sitemap generation for admin-created recipes.
2. Image optimisation pipeline for recipe photos.
3. Analytics on AI Chef usage and popular recipes.

## 3. Success metrics

- CI stays green on every push/PR.
- Pure-logic coverage stays ≥ 90% statements / ≥ 85% branches / ≥ 80% functions (current: 98.51% / 94.91% / 87.93%).
- Zero ESLint errors; no new warnings.
- No increase in production JS payload without a documented reason.
- Every bug fix arrives with a regression test.

## 4. Agent roles

- **Designer** — owns `design-tokens.json`, `docs/design-system.md`, component consistency, accessibility and visual review.
- **Tester** — owns unit tests, coverage thresholds, E2E/accessibility test additions and regression checks.
- **Developer** — owns `src/` features, refactors, CI, type safety, build and `npm run verify`.

See `.opencode/agents/` and `.opencode/skills/` for their instructions and reusable skills.
