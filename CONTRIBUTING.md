# Contributing to Georgian Kitchen AI

Thanks for helping improve the project. This guide covers the local workflow, quality gates and the agent roles used for day-to-day work.

## Prerequisites

- Node.js **20+** (verified with Node 22 and 24)
- npm (bundled with Node)

## Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` only when you need Supabase or AI features. The app runs in local Demo mode without any environment variables.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on `http://localhost:5173`. |
| `npm run build` | Type-check with `tsc --noEmit` and create a production build. |
| `npm run preview` | Serve the production build locally. |
| `npm run typecheck` | Type-check only. |
| `npm run lint` | Run ESLint over the repository. |
| `npm run test` | Run the Vitest unit suite. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run test:coverage` | Run tests with coverage and enforce thresholds. |
| `npm run verify` | Run typecheck → lint → test → build. Use before opening a PR. |
| `npm run generate:seed` | Rebuild `supabase/seed.sql` from `src/data`. |
| `npm run generate:sitemap` | Rebuild `public/sitemap.xml`. |
| `npm run assets:build` | Run both generators. |

## Quality gates

Every change should pass:

1. `npm run lint` — zero errors (warnings should not increase).
2. `npm run typecheck` — strict TypeScript, no errors.
3. `npm run test:coverage` — all tests green and coverage thresholds met.
4. `npm run build` — production build succeeds.

The same gates run in GitHub Actions (`.github/workflows/ci.yml`).

## Code conventions

- **TypeScript strict mode** is enabled. Avoid `any`; prefer `unknown` + narrowing or explicit types.
- **Pure logic belongs in `src/lib/`** and should have a matching `*.test.ts` file next to it.
- **Design tokens live in `design-tokens.json`.** Do not add raw hex values to components; see [`docs/design-system.md`](docs/design-system.md).
- **All user-facing strings go through i18n** (`src/i18n/locales/ka.ts` and `en.ts`). Georgian is the default locale.
- **Data access goes through `src/lib/api/*`.** Do not call Supabase directly from components.
- **Preserve existing patterns** (`cn()`, UI primitives in `src/components/ui`, error translation via `describeError`).

## Testing strategy

- **Unit tests** cover pure helpers: scaling, ingredient matching, schemas, parsing, locale formatting, errors, shopping-list building and DOM utilities.
- **Seed data integrity tests** check that recipes, ingredients, regions and categories reference each other correctly.
- Coverage thresholds (configured in `vitest.config.ts`): statements ≥ 90%, branches ≥ 85%, functions ≥ 80%, lines ≥ 90% for the pure-logic modules listed there.
- When you fix a bug, add a regression test first or alongside the fix.

## Agent workflow

This repository includes OpenCode agents and skills under `.opencode/`:

| Agent | Focus | Main skills |
| --- | --- | --- |
| **Designer** | Design system, tokens, layout and accessibility | `design-tokens`, `accessibility-review`, `component-library` |
| **Tester** | Regression safety, coverage and test quality | `unit-tests`, `test-coverage`, `test-review` |
| **Developer** | Feature work, refactoring, CI and type safety | `code-refactor`, `ci-pipeline`, `type-safety` |

See [`docs/agent-schedule.md`](docs/agent-schedule.md) for the recurring cadence and the improvement plan.

### Suggested PR flow

1. Developer implements and runs `npm run verify`.
2. Tester reviews tests and coverage, and requests missing edge cases.
3. Designer reviews visual/accessibility changes when UI is affected.
4. Merge only when CI is green.

## Pull request checklist

- [ ] The change has a clear, focused scope.
- [ ] Tests added or updated for new behaviour and bug fixes.
- [ ] `npm run verify` passes locally.
- [ ] New strings exist in both `ka` and `en` locale files.
- [ ] Design token changes are documented in `docs/design-system.md`.
- [ ] No secrets, `.env.local` values or credentials are committed.
- [ ] `CHANGELOG.md` updated for user-visible changes.
