---
name: Type Safety
description: Audit TypeScript strictness, eliminate unsafe any/ts-ignore usage and keep domain types aligned with runtime validation.
---

# Type Safety

Use this skill for type-error triage, strictness audits and typing new code.

## Current setup

- `tsconfig.json`: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `moduleResolution: bundler`, path alias `@/*`.
- Runtime validation uses Zod schemas in `src/lib/schemas.ts`; shared domain types live in `src/types/index.ts`.
- Supabase Edge Function types are outside the main tsconfig (`supabase/functions` is excluded from ESLint and built with Deno).

## Workflow

1. Run `npm run typecheck` and fix errors at the source (never with `any`, `@ts-ignore`, `@ts-expect-error` unless documented and unavoidable).
2. Search for risky escapes:
   ```bash
   grep -rnE "\bany\b|@ts-ignore|@ts-expect-error|as unknown as" src --include="*.ts" --include="*.tsx"
   ```
3. For external data (API, localStorage, user input), prefer `unknown` + Zod schema parsing over type assertions.
4. Keep `src/types/index.ts` aligned with `supabase/migrations` columns and `src/lib/schemas.ts` validation.
5. For new discriminated unions (statuses, modes, error codes), handle all cases (`switch` exhaustiveness or `never` check).
6. Run `npm run typecheck && npm run lint` before finishing.

## Guardrails

- Do not disable strict flags globally.
- Do not loosen a Zod schema just to make a test pass.
- Report any remaining unsafe casts with file and line references.
