# Architecture Overview

Georgian Kitchen AI is a bilingual (Georgian `ka` / English `en`) single-page application built with React 18, Vite 6, TypeScript 5.7 (strict), Tailwind CSS and Supabase.

## Repository layout

```text
.
├── design-tokens.json          # Design system source of truth
├── docs/                       # Design system, improvement plan, schedule
├── public/                     # Static assets (robots.txt, sitemap.xml, favicon)
├── scripts/                    # Build-time generators + local AI proxy middleware
├── src/
│   ├── components/             # UI primitives, layout, recipe components
│   ├── context/                # Auth and Toast providers
│   ├── data/                   # Typed seed catalog (recipes, regions, ingredients)
│   ├── hooks/                  # useLocale, useSeo, useFavorites, useRecentlyViewed
│   ├── i18n/                   # i18next setup + ka/en locale files
│   ├── lib/                    # Pure logic, schemas, API repositories, demo store
│   │   └── api/                # Supabase / demo-mode data access layer
│   ├── pages/                  # Route-level pages (including admin dashboard)
│   ├── types/                  # Shared domain types
│   ├── App.tsx                 # Router and route-level code splitting
│   └── main.tsx                # App entry point
├── supabase/
│   ├── migrations/             # PostgreSQL schema, RLS policies, RPCs
│   ├── functions/              # Deno Edge Functions (AI Chef proxy)
│   └── seed.sql                # Generated seed data
├── .github/workflows/ci.yml    # CI quality gates
└── .opencode/                  # Project agents and skills
```

## Data modes

The API layer (`src/lib/api/*`) exposes one interface with two implementations selected at build/run time:

1. **Demo mode (default)** — no Supabase env vars. Uses the typed seed catalog in `src/data` plus browser `localStorage` (`gk.v1.*`) for admin edits, demo accounts, favorites, lists, comments and AI usage.
2. **Supabase mode** — when valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are present. Uses PostgreSQL with Row Level Security, Supabase Auth and Storage.

AI Chef Modes B/C call Gemini through a server-side bridge only: the `ai-chef` Edge Function in production and a Vite middleware in local dev/preview. Shared validation and prompt logic lives in `supabase/functions/_shared/ai-core.ts`. The API key never reaches the browser.

## Testing boundaries

- **Pure modules** (`src/lib/errors.ts`, `locale.ts`, `scaling.ts`, `schemas.ts`, `shopping.ts`, `utils.ts`, `video.ts`, `ingredientMatch.ts`) are covered by Vitest in Node and jsdom with coverage thresholds.
- **Seed data integrity** is checked by `src/lib/ingredientMatch.test.ts`.
- **Browser flows and live Supabase/Edge Functions** are not yet covered by end-to-end tests; this is tracked in the improvement plan.
