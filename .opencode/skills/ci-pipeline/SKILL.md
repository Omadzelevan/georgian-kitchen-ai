---
name: CI Pipeline
description: Maintain the GitHub Actions workflow so lint, typecheck, coverage tests and build run reliably on every push and pull request.
---

# CI Pipeline

Use this skill when changing scripts, dependencies, test/build tooling or `.github/workflows/ci.yml`.

## Current pipeline

`.github/workflows/ci.yml` runs on push to `main`/`master` and on every pull request:

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run test:coverage`
5. `npm run build`
6. upload `coverage/` artifact (even on failure)

## Workflow

1. Read `package.json` scripts, `package-lock.json` changes and `.github/workflows/ci.yml`.
2. Any script referenced in CI must exist in `package.json` and work locally.
3. Keep Node version aligned with `engines.node` (currently ≥ 20; CI uses Node 20).
4. If you add a step, place it in the order: install → lint → typecheck → test → build.
5. Ensure coverage thresholds are enforced by `test:coverage`, not by an optional step.
6. When adding native optional dependencies, verify `npm ci` on Linux succeeds (rollup/esbuild native packages).
7. Run `npm run verify` locally to mirror CI.

## Guardrails

- Do not use `continue-on-error` for lint/test/build gates.
- Do not commit secrets or `.env.local`; CI runs in demo mode without them.
- Do not bump major Node/Action versions without checking deprecations.
