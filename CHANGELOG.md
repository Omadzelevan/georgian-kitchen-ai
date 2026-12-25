# Changelog

All notable changes to Georgian Kitchen AI are documented in this file.

## [Unreleased]

### Added

- **ESLint 9 flat config** (`eslint.config.js`) with TypeScript, React Hooks and React Refresh rules; new `lint` script.
- **Coverage gates** via `@vitest/coverage-v8` and `npm run test:coverage` with thresholds in `vitest.config.ts`.
- **126 unit tests** covering errors, video URL parsing, locale formatting, utility helpers (including DOM paths), Zod schemas and shopping-list generation.
- **Design tokens as code**: `design-tokens.json` is now the single source of truth consumed by `tailwind.config.ts`.
- **Design system documentation** in `docs/design-system.md`.
- **Contributor guide** in `CONTRIBUTING.md` and this changelog.
- **CI workflow** in `.github/workflows/ci.yml` running lint, typecheck, tests with coverage and production build on Node 20.
- **OpenCode agents and skills** under `.opencode/` for Designer, Tester and Developer workflows.
- **Improvement plan and schedule** in `docs/improvement-plan.md` and `docs/agent-schedule.md`.

### Fixed

- `formatClock()` and `formatDuration()` no longer return `NaN` for non-finite inputs; they fall back to `00:00` / `0 min`.
- Renamed `useDemoAccount` to `signInDemoAccount` in `Login.tsx` so it is not misidentified as a React Hook.
- Removed a stale `eslint-disable` comment for an uninstalled accessibility rule.

### Changed

- `Login.tsx` demo-account buttons now call `signInDemoAccount()` (no behaviour change).
- README verification and scripts sections updated for the new quality commands.
