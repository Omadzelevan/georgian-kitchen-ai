---
name: Component Library
description: Audit, extend and reuse the UI primitives in src/components/ui while keeping variants, accessibility and design tokens consistent.
---

# Component Library

Use this skill when adding a UI component or changing an existing primitive.

## Existing primitives

Inspect `src/components/ui/` first: `Button`, `Badge`, `Modal`, `Pagination`, `Section`, `Form`, `Feedback`, `StarRating`, `VideoPlayer`. Shared helpers live in `src/lib/utils.ts` (`cn`).

## Workflow

1. Read the closest existing primitive and its call sites before creating anything new.
2. Reuse tokens from `design-tokens.json` (via Tailwind classes) rather than raw values.
3. Design variants explicitly (size, tone, loading/disabled states) and keep the prop API small and typed.
4. Ensure the component handles loading, empty and error states where relevant.
5. Ensure all user-facing copy comes from `useTranslation()` / i18n keys present in both locales.
6. Ensure focus-visible, keyboard behaviour and ARIA attributes are correct.
7. Add or update a test if the component exposes pure logic; otherwise document manual verification steps.
8. Run `npm run typecheck && npm run build`.

## Guardrails

- Do not create parallel versions of existing primitives without a clear reason.
- Do not couple primitives to page-specific data or Supabase calls.
- Keep exports compatible; update all call sites if a prop changes.
