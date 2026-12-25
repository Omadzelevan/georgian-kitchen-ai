# Georgian Kitchen AI — Design System

Single source of truth: [`design-tokens.json`](../design-tokens.json). Tailwind consumes the tokens directly in [`tailwind.config.ts`](../tailwind.config.ts), so colour, type, radius, shadow and motion changes must be made in the JSON file and then verified in the UI.

## 1. Brand direction

Warm, editorial, restrained: ivory paper, dark ink, burgundy as the primary accent, olive as the secondary accent. The interface should feel like a carefully printed cookbook — generous whitespace, serif display headings, quiet sans-serif body copy, minimal borders.

## 2. Colour tokens

| Token | Value | Typical use |
| --- | --- | --- |
| `ivory.DEFAULT` / `ivory.100` | `#F7F4ED` | Page background |
| `ivory.50` | `#FCFBF7` | Lightest surface / cards on ivory |
| `ivory.200` | `#F0EBE0` | Secondary surface |
| `ivory.300` | `#E5DDCE` | Borders and dividers on ivory |
| `ivory.400` | `#D3C8B4` | Muted decorative elements |
| `ink.DEFAULT` | `#29251F` | Primary text, dark panels |
| `ink.soft` | `#4A4339` | Secondary text |
| `ink.muted` | `#6E665A` | Supporting copy, captions |
| `ink.faint` | `#988F81` | Disabled / placeholder text |
| `burgundy.DEFAULT` | `#803D35` | Primary actions, links, active states |
| `burgundy.dark` | `#632D27` | Hover / pressed states |
| `burgundy.deep` | `#4A211D` | Strong emphasis |
| `burgundy.light` | `#A25B51` | Decorative accents |
| `burgundy.tint` | `#F4E8E5` | Soft backgrounds, badges |
| `olive.DEFAULT` | `#78815B` | Secondary accent, success-like tones |
| `olive.dark` | `#5C6445` | Secondary hover |
| `olive.light` | `#98A07D` | Decorative accents |
| `olive.tint` | `#EDEFE4` | Soft backgrounds |
| `paper` | `#FFFFFF` | Cards, modals, inputs |
| `line` | `rgba(41, 37, 31, 0.12)` | Default borders |
| `line-strong` | `rgba(41, 37, 31, 0.24)` | Emphasised borders |

**Rules**

- Body text on ivory/paper must use `ink.DEFAULT` or `ink.soft`.
- `ink.faint` is only for placeholder/disabled content — never for essential instructions.
- Burgundy text on ivory is acceptable for links/buttons only when contrast is checked; prefer `burgundy.dark` on tinted backgrounds.
- Do not introduce new hex values in components. Add a token here first.

## 3. Typography

| Role | Token | Stack |
| --- | --- | --- |
| Display / headings | `font-display` | `var(--font-display)`, Georgia, serif |
| Body / UI | `font-sans` | `var(--font-body)`, system-ui, sans-serif |

- Editorial kickers use `tracking-editorial` (`0.18em`) and `tracking-wide2` (`0.28em`) with uppercase text.
- Headings should remain readable in both Georgian and English; avoid fixed heights on translated text.
- Keep body copy within `max-w-prose2` (`68ch`) for comfortable reading.

## 4. Spacing, radii, elevation, motion

- Spacing follows Tailwind's 4px scale; documented steps live under `spacing` in the tokens file.
- Corner radii: `xs` 2px, `sm` 3px, default 4px, `md` 6px, `lg` 10px. Editorial surfaces are intentionally sharp.
- Elevation: `shadow-soft` for subtle separation, `shadow-card` for cards, `shadow-lift` for hover/floating states.
- Motion: `ease-editorial` (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances and reveals; `fade-up`, `fade-in`, `shimmer` animations are available.
- Always respect `prefers-reduced-motion`; transitions must be non-essential decoration only.

## 5. Component guidelines

- Use the primitives in `src/components/ui/` (`Button`, `Badge`, `Modal`, `Pagination`, `Form`, `Feedback`, `Section`, `StarRating`, `VideoPlayer`) before creating new one-off elements.
- Every interactive control needs visible `:focus-visible` styling, an accessible name, and a keyboard path.
- Loading, empty and error states are part of the component contract — never leave a blank region.
- Georgian is the default locale. Every user-facing string goes through i18n; no hard-coded copy in components.
- Icons from `lucide-react` are decorative by default (`aria-hidden="true"`); icon-only buttons need `aria-label`.

## 6. Accessibility checklist

- [ ] Text meets WCAG AA contrast (4.5:1 for body text, 3:1 for large text/UI components).
- [ ] All interactive elements are reachable by Tab and operable by keyboard.
- [ ] Focus indicators are visible in both locales.
- [ ] Form fields have labels and error messages linked via `aria-describedby`.
- [ ] Images have meaningful `alt` text, or empty `alt=""` when decorative.
- [ ] Motion respects `prefers-reduced-motion`.
- [ ] Dialogs trap focus and restore focus on close.
- [ ] Layout does not break when English text is longer than Georgian (and vice versa).

## 7. Change checklist for the Designer agent

1. Update `design-tokens.json` first.
2. Run `npm run typecheck && npm run build` to confirm Tailwind still compiles.
3. Review affected components in both `ka` and `en`.
4. Update this document if a token is added, renamed or removed.
