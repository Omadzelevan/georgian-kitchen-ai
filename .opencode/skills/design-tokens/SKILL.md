---
name: Design Tokens
description: Add, change or audit design tokens in design-tokens.json and keep Tailwind and the design-system docs in sync.
---

# Design Tokens Workflow

Use this skill when changing colours, typography, spacing, radii, shadows, motion or any visual token.

## Files

- `design-tokens.json` — single source of truth.
- `tailwind.config.ts` — consumes the token JSON.
- `docs/design-system.md` — human-readable palette and rules.

## Steps

1. Read `design-tokens.json`, `tailwind.config.ts` and `docs/design-system.md`.
2. Decide whether an existing token can be reused. Prefer extending an existing scale over adding a near-duplicate.
3. Edit `design-tokens.json` first. Keep keys compatible with Tailwind (`colors`, `fontFamily`, `borderRadius`, `boxShadow`, `animation`, etc.).
4. Verify Tailwind still picks the values up by running:
   ```bash
   npm run typecheck && npm run build
   ```
5. Update `docs/design-system.md` whenever a token is added, renamed or removed.
6. Search for raw hex values introduced in `src/` and move them to tokens:
   ```bash
   grep -rnE "#[0-9a-fA-F]{3,8}" src --include="*.tsx" --include="*.ts"
   ```
   Existing legacy values should be reported, not blindly mass-changed.

## Guardrails

- Do not break the Tailwind JSON shape (for example, keep `DEFAULT` keys where components rely on `bg-burgundy` or `bg-ivory`).
- Confirm both `ka` and `en` layouts after visual token changes.
- Report any component that still hard-codes colours with file and line references.
