---
name: Accessibility Review
description: Review UI changes for WCAG AA accessibility, keyboard support, focus states, contrast, motion and bilingual layout issues.
---

# Accessibility Review

Use this skill for any UI-affecting change or a dedicated accessibility audit.

## Checklist

1. **Semantics & landmarks** — one `main`, meaningful heading order (`h1` → `h2` → `h3`), sections labelled with `aria-labelledby` where needed.
2. **Keyboard** — every interactive element is reachable by Tab and operable with Enter/Space; dialogs trap focus and restore it on close.
3. **Focus visibility** — `focus-visible` styles exist and are not removed by `outline-none` without a replacement.
4. **Forms** — every input has a `<label>` or `aria-label`; errors are announced and associated with `aria-describedby` / `aria-invalid`.
5. **Images & icons** — meaningful images have descriptive `alt`; decorative images use `alt=""`; icon-only buttons have `aria-label`.
6. **Contrast** — body text ≥ 4.5:1, large text and UI boundaries ≥ 3:1. Pay special attention to `ink.muted`, `ink.faint`, burgundy on tinted backgrounds and placeholder text.
7. **Motion** — animations respect `prefers-reduced-motion`.
8. **Bilingual layout** — verify in both Georgian (`ka`) and English (`en`); English strings are often longer, Georgian has different word shapes.
9. **Live regions** — toasts/alerts use `role="status"` or `role="alert"` as appropriate.
10. **Tables/charts** — charts have textual summaries; tables have captions/headers.

## Useful commands

```bash
# Find images missing alt text (manual scan of output)
grep -rn "<img" src --include="*.tsx"

# Find icon-only buttons or buttons without text (manual scan)
grep -rn "<button" src --include="*.tsx"
```

## Report format

List findings in severity order (critical → minor) with file and line references, the WCAG principle affected and a concrete fix. If no issues are found, state what was checked and what could not be verified automatically.
