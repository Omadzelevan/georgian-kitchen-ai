# Georgian Kitchen AI

**Georgian flavor, step by step.** A premium bilingual (Georgian `ka` / English `en`) Georgian cuisine platform: an editorial recipe encyclopedia, regional guides, video tutorials, a personal kitchen area, an AI Chef and a role-protected admin dashboard.

> **Sample-content notice.** Every recipe shipped in the seed catalog is development content marked `is_sample = true` and labelled in the UI as a sample recipe. Nothing in the seed catalog is presented as professionally tested or verified. The AI Chef's generated dishes are clearly labelled **AI-generated, unverified** suggestions.

---

## 1. What is included

| Area | Highlights |
| --- | --- |
| **Home** | Editorial hero with dish artwork, recipe search, AI Chef promo, popular recipes, regional collection, featured videos, seasonal picks, recently added, footer with navigation + language selector. |
| **Recipe catalog** (`/recipes`) | Text search + filters (region, category, difficulty, total time, dietary, seasonal, has video) + sorting, pagination, loading/empty/error states. Usable without an account. |
| **Recipe detail** (`/recipes/:slug`) | Bilingual titles, intro, region/category, prep & cook times, difficulty, servings adjuster with accurate quantity recalculation, grouped ingredients, steps with optional images and per-step cooking timers, optional embedded video, tips, related recipes, favorites, 1–5 star ratings, comments. |
| **Regions** (`/regions`, `/regions/:slug`) | Overview of 9 Georgian regions; each detail page lists its published recipes (regions without recipes show an honest empty state). |
| **Videos** (`/videos`) | Compact gallery of recipes with embedded YouTube/Vimeo tutorials (external embeds only, credit shown). |
| **AI Chef** (`/ai-chef`) | Three modes: **A** ingredient matching against verified catalog recipes (client-side, works in demo mode), **B** AI dish suggestions (clearly labelled unverified), **C** fridge/pantry photo → ingredient recognition → user confirmation before generating. Usage quota display, validation, localized errors, saved suggestions. |
| **My Kitchen** (`/my-kitchen`) | Personal hub for signed-in users: recently viewed, favorites preview, shopping lists, saved AI suggestions; guests see an honest sign-in prompt. |
| **Favorites** (`/favorites`) | Saved recipes for the signed-in user. |
| **Shopping list** (`/shopping-list`) | Multiple lists, add ingredients from a recipe at the chosen servings, add/check/edit/delete items, clear checked items, copy/export as text. |
| **Auth** (`/login`, `/register`, `/profile`) | Email + password registration, login, password-reset request (Supabase mode), profile editing (display name + preferred language). |
| **Premium** (`/premium`) | Plan comparison (free vs premium AI quota). No payment is taken: in demo mode the plan can be previewed locally; in Supabase mode the button records an early-access request in `premium_requests`. |
| **Admin** (`/admin`, role-protected) | Overview KPIs, recipe table (search/filter, publish/unpublish, delete), full recipe editor (ka/en translations, ingredients with inline "new ingredient" dialog, steps with images and timers, photo upload, video URL validation, dietary/seasonal tags, draft vs publish with validation), comment moderation, AI usage charts (Recharts) and recent requests table. |
| **Languages** | Georgian is the default locale; English is one click away. Choice persists in `localStorage` and drives `<html lang>`. |
| **SEO & a11y** | Per-route title/description/canonical/OG tags via `useSeo`, `sitemap.xml`, `robots.txt`, semantic landmarks, skip link, labelled controls, focus-visible styles, reduced-motion friendly transitions. |

---

## 2. Tech stack

- **Frontend:** React 18, Vite 6, TypeScript 5.7 (strict), Tailwind CSS 3.4, React Router 6, React Hook Form + Zod, Recharts, lucide-react, i18next + react-i18next.
- **Backend:** Supabase — PostgreSQL, Auth, Storage (`recipe-media` bucket), Edge Functions (Deno) for the AI proxy, Row Level Security.
- **AI:** Google Gemini via a server-side bridge (`GEMINI_API_KEY` never reaches the browser): the `ai-chef` Supabase Edge Function in production and a Vite dev/preview middleware in local Demo Mode. Both share the same validation, prompt and response-sanitising core (`supabase/functions/_shared/ai-core.ts`). Model is configurable with `GEMINI_MODEL` (default `gemini-3.5-flash`).
- **Testing:** Vitest unit tests with V8 coverage and enforced thresholds; jsdom for DOM utilities.
- **Quality tooling:** ESLint 9 (flat config) + `typescript-eslint`, `npm run verify` composite gate, GitHub Actions CI (lint → typecheck → coverage → build).
- **Design system:** `design-tokens.json` as the single source of truth consumed by Tailwind; guidelines in `docs/design-system.md`.

---

## 3. Quick start

Requirements: Node.js **20+** (verified with Node 24) and npm.

```bash
npm install
npm run dev        # http://localhost:5173
```

The app works immediately **without any backend** in local **Demo mode** (see below). To enable AI Chef Modes B/C locally, copy `.env.example` to `.env.local`, add your server-side `GEMINI_API_KEY` there (no `VITE_` prefix — it is never exposed to the browser), and use `npm run dev` or `npm run preview`.

```bash
npm run build          # tsc --noEmit && vite build
npm run preview        # serve the production build
npm run test           # vitest run
npm run test:coverage  # vitest run --coverage (thresholds enforced)
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run verify         # typecheck → lint → test → build
```

Other scripts:

| Script | Purpose |
| --- | --- |
| `npm run test:watch` | Run Vitest in watch mode while developing. |
| `npm run generate:seed` | Rebuild `supabase/seed.sql` from the typed catalog in `src/data`. |
| `npm run generate:sitemap` | Rebuild `public/sitemap.xml`. |
| `npm run assets:build` | Runs both generators. |

Project agents and reusable skills for Designer, Tester and Developer workflows live in `.opencode/`. See [`CONTRIBUTING.md`](CONTRIBUTING.md), [`docs/improvement-plan.md`](docs/improvement-plan.md) and [`docs/agent-schedule.md`](docs/agent-schedule.md).

---

## 4. Data modes

The data layer (`src/lib/api/*`) has two implementations behind the same interface, selected at build/run time:

### Demo mode (default when no Supabase env vars are set)

- The catalog is the typed seed data in `src/data` (10 sample recipes, 9 regions, 6 categories, 37 ingredients). Admin edits are stored in `localStorage` under `gk.v1.*` keys.
- Accounts are browser-local with PBKDF2-hashed passwords (never use this mode as real authentication).
- Favorites, ratings, comments, shopping lists, saved AI suggestions, recently viewed and AI usage rows are stored per browser in `localStorage`.
- Seeded demo comments are prefixed with `Demo comment:` and authored by `Guest Reader (demo)`. No fake ratings are seeded.
- **Demo accounts** (also shown as quick-fill buttons on `/login`):

  | Role | Email | Password | Plan |
  | --- | --- | --- | --- |
  | Admin | `admin@georgiankitchen.demo` | `demo1234` | `premium` |
  | Guest | `guest@georgiankitchen.demo` | `demo1234` | `free` |

- AI Chef **Mode A** (ingredient matching) works fully offline in demo mode.
- AI Chef **Modes B and C** work locally when a server-only `GEMINI_API_KEY` is present in `.env.local` (or the process environment) and the app is served by `npm run dev` or `npm run preview`. The Vite middleware (`scripts/local-ai-proxy.ts`) exposes `POST /api/ai-chef` with the same contract as the Edge Function and calls Gemini from Node. The key is read inside the Vite config process only and is **not** included in `import.meta.env` or the client bundle.
- Local AI quota (5/24h free, 50/24h premium) is enforced in-memory per demo user by the Vite bridge and mirrored in the browser's persistent demo usage log (`gk.v1.ai-usage`), so admin usage charts show real local requests. If the key is missing, the `ai-chef` tab shows a localized "not configured" panel while Mode A keeps working.
- A **static build served without Vite** (e.g. Netlify/Vercel/S3) has no local bridge; use the Supabase Edge Function there.
- Admin AI usage charts use clearly labelled **illustrative** demo series plus any real local rows (`illustrative: true` banner).

### Supabase mode

Set the two public variables in `.env.local` (see `.env.example`). When both are valid, every repository switches to Supabase (PostgreSQL + Auth + Storage + Edge Functions).

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
VITE_SITE_URL=https://your-domain.example
```

Only the **anon** key is ever exposed to the browser; secrets stay in Edge Function secrets.

---

## 5. Supabase setup

### 5.1 Database

The SQL is ordered:

```
supabase/migrations/0001_schema.sql     tables, enums, indexes, triggers, rating aggregation, new-user profile trigger
supabase/migrations/0002_rls.sql        is_admin() helper + Row Level Security policies on every table
supabase/migrations/0003_functions.sql  search_recipes, consume_ai_quota, finalize_ai_usage, admin_ai_usage, admin_ai_usage_daily
supabase/migrations/0004_storage.sql    recipe-media bucket + storage.objects policies
supabase/seed.sql                       generated seed data (reference tables + 10 sample recipes)
```

**Option A — Supabase CLI (local or linked project):**

```bash
supabase start                 # local stack
supabase db reset              # applies migrations + supabase/seed.sql
# or, against a linked hosted project:
supabase db push               # applies pending migrations
```

For a hosted project after `db push`, run `supabase/seed.sql` once in the SQL editor (or with `psql`) to load the reference tables and sample recipes.

**Option B — Dashboard only:** open **SQL Editor** and run, in order, `0001_schema.sql`, `0002_rls.sql`, `0003_functions.sql`, `0004_storage.sql`, then `seed.sql`.

### 5.2 Auth settings

- Enable **Email** provider. For local development you can keep email confirmation off (`supabase/config.toml` does this); in a hosted project enable confirmation and add your site URL + `https://your-domain/my-kitchen` to **Auth → URL Configuration → Redirect URLs**.
- A trigger (`on_auth_user_created` → `handle_new_user()`) creates a `profiles` row for every new user with `role = 'user'`, `plan = 'free'`.

### 5.3 Promote an admin

Register a normal account first, then run in the SQL editor:

```sql
update public.profiles
   set role = 'admin'
 where email = 'you@example.com';
```

Admins can open `/admin`. To also give an account the higher AI quota (50 requests / 24 h instead of 5):

```sql
update public.profiles set plan = 'premium' where email = 'you@example.com';
```

Admin access is enforced by RLS and `security definer` checks, not only by the route guard.

### 5.4 Deploy the `ai-chef` Edge Function

```bash
supabase functions deploy ai-chef
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
# optional (these are also the defaults):
supabase secrets set GEMINI_MODEL=gemini-3.5-flash
supabase secrets set ALLOWED_ORIGINS=https://your-domain.example,http://localhost:5173
```

For local Supabase serving you can reuse the same key from `.env.local`: `supabase functions serve ai-chef --env-file .env.local`. The function imports the shared core from `supabase/functions/_shared/ai-core.ts`; deploy the `ai-chef` function as usual and the CLI bundles the shared module.

`supabase/config.toml` sets `verify_jwt = false` for this function so that the function can answer missing/expired sessions with a structured `{ "error": { "code": "unauthorized" } }` body; the function still verifies the caller's JWT with Supabase Auth before doing anything. With older CLI versions add `--no-verify-jwt` to the deploy command.

| Secret | Required | Default | Notes |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | yes | — | Server-side only. If missing, the function returns `not_configured` (HTTP 503). |
| `GEMINI_MODEL` | no | `gemini-3.5-flash` | Any Gemini model supporting `generateContent` with JSON response schema. Google has retired `gemini-2.5-flash` for new API keys, so the default is `gemini-3.5-flash`. |
| `ALLOWED_ORIGINS` | no | `*` | Comma-separated browser origins allowed by CORS. |

---

## 6. AI Chef design

- **Mode A — Cook from what I have.** Pure client-side. Ingredient text is normalized (case, punctuation, bilingual aliases from the ingredient dictionary), matched against published catalog recipes, and ranked by weighted coverage where key ingredients count more. Results show matched ingredients, missing ingredients (required vs optional) and a compatibility percentage. Verified catalog recipes are always preferred over AI suggestions.
- **Mode B — Suggest a dish.** Sends the ingredients, preferences, diet, servings and time limit to the server bridge (`/api/ai-chef`): the `ai-chef` Edge Function in Supabase mode, or the local Vite middleware in Demo Mode. The shared core validates the request, calls Gemini with a JSON response schema, sanitizes the result (including a guaranteed safety/allergen note and missing-ingredient list) and returns a suggestion that the UI labels **AI-generated — unverified**. Nothing generated here is written into the verified recipe catalog.
- **Mode C — Photo recognition.** The browser checks the photo is ≤ 4 MB (JPEG/PNG/WebP), sends it as base64 to the same bridge, which asks Gemini to list visible ingredients with confidence. **The user confirms/edits the list before a suggestion is generated** — recognition never auto-generates a recipe.

**Quota & usage tracking**

- Free: 5 AI requests (suggest + recognize) per rolling 24 hours. Premium: 50.
- Supabase mode: `consume_ai_quota(p_mode)` checks and reserves atomically (advisory lock per user), inserts a pending row, and logs a `rate_limited` row when exhausted; `finalize_ai_usage(...)` completes it with model, token counts, latency, locale and status (`success` / `error` / `rate_limited`).
- Demo Mode: the Vite bridge keeps a rolling 24-hour reservation counter per demo user in memory; the client also checks its persistent demo usage log before calling, and records each attempt (`success` / `error` / `rate_limited`) in `gk.v1.ai-usage` so the quota survives page reloads and admin usage charts show real requests.
- Keys live only in server-side env/secrets. Request/response validation happens on both the client (`src/lib/schemas.ts`) and the shared server core (`ai-core.ts`).

**Error codes returned by the function** (mapped to localized messages in `src/lib/api/ai.ts`): `unauthorized`, `invalid_input`, `payload_too_large`, `not_configured`, `quota_exceeded`, `rate_limited`, `provider_error`, `method_not_allowed`.

---

## 7. Database overview

| Table | Purpose |
| --- | --- |
| `profiles` | 1:1 with `auth.users`; `role` (`user`/`admin`), `plan` (`free`/`premium`), `preferred_locale`. Role/plan/email are protected from self-service edits by a trigger. |
| `regions`, `categories`, `ingredients` | Public reference data (bilingual names, ingredient aliases/categories). |
| `recipes` | Core recipe record: status (`draft`/`published`/`archived`), `is_sample`, FKs to region/category, times, servings, dietary/seasonal arrays, media URLs, denormalised rating summary and popularity. |
| `recipe_translations` | `ka`/`en` title, summary, intro, tips. |
| `recipe_ingredients` | Ordered ingredient lines with quantity, unit, note, group, optional/key flags. |
| `recipe_steps` | Ordered steps with ka/en text, optional image URL, optional timer seconds. |
| `recipe_media` | Additional gallery/media rows. |
| `favorites`, `ratings`, `comments` | User data. Ratings trigger keeps `recipes.rating_avg` / `rating_count` in sync. Comments have a moderation status and show on a recipe only when `published`. |
| `shopping_lists`, `shopping_list_items` | Per-user lists and items. |
| `ai_usage` | One row per AI request (or rate-limited attempt); written only through the security-definer RPCs. |
| `ai_suggestions` | Saved AI suggestions (JSON payload). |
| `premium_requests` | Early-access interest recorded from the Premium page. |

**RPCs / functions**

- `search_recipes(p_q, p_region, p_category, p_difficulty, p_max_time, p_diet, p_season, p_has_video, p_sort, p_limit, p_offset)` → `(id, total)`; published recipes only.
- `consume_ai_quota(p_mode)`, `finalize_ai_usage(...)` — quota reservation and completion.
- `admin_ai_usage(p_limit)`, `admin_ai_usage_daily(p_days)` — admin-only usage reporting (raise `permission denied` for non-admins).

**RLS summary**

- Public (anon + authenticated) read of published recipes and their children, regions, categories, ingredients, published comments.
- Admin-only create/update/delete for catalog tables and `storage.objects` writes in `recipe-media`; admins can moderate comments and read all profiles/usage.
- Users manage only their own favorites, ratings, comments, shopping lists, AI suggestions and premium requests. `ai_usage` rows are inserted/updated only by security-definer RPCs.

---

## 8. Media, artwork and video credits

- Recipe photos are uploaded from the admin editor: in Supabase mode to the public `recipe-media` bucket (`recipes/<timestamp>-<name>.<ext>`, max 5 MB, JPEG/PNG/WebP, admin-only writes); in demo mode the image is downscaled to a compact JPEG data URL stored locally.
- Seed recipes reference `/images/recipes/<slug>.jpg`. Those photo files are **not** bundled (no copyrighted images are shipped); `SmartImage` falls back to original editorial SVG illustrations (`src/components/FoodArtwork.tsx`) so every card renders attractively. Drop licensed photos into `public/images/recipes/` to replace them.
- Videos are external embeds (YouTube/Vimeo), validated with `src/lib/video.ts`. Seed tutorials are credited to their original channels:

  | Recipe | Channel |
  | --- | --- |
  | Khinkali | Georgian Cuisine at Tamada's Table |
  | Imeretian Khachapuri | No Frills Kitchen |
  | Adjarian Khachapuri | The Cooking Foodie |
  | Lobio | No Frills Kitchen |
  | Chakapuli | No Frills Kitchen |
  | Elarji | Shaksen |
  | Gebzhalia | — (no video) |
  | Kubdari | MILCAKES |
  | Chikhirtma | No Frills Kitchen |
  | Churchkhela | No Frills Kitchen |

  Embeds are owned by their respective creators; replace them with your own or properly licensed videos before a commercial launch.

---

## 9. Project structure

```
public/                     favicon, robots.txt, sitemap.xml (generated)
scripts/                    generate-seed.ts, generate-sitemap.ts
src/
  components/
    layout/                 Header, Footer, LanguageSwitcher, Layout + ScrollToTop
    recipe/                 RecipeCard, FavoriteButton, StepTimer
    routing/Guards.tsx      RequireAuth, AdminRoute
    ui/                     Button, Badge, Form controls, Feedback, Modal, Pagination, Section, StarRating, VideoPlayer
    FoodArtwork.tsx         original SVG dish illustrations (image fallbacks)
  context/                  AuthContext, ToastContext
  data/                     typed seed catalog (recipes, regions, categories, ingredients)
  hooks/                    useLocale, useSeo, useFavorites, useRecentlyViewed
  i18n/                     i18next setup + en.ts / ka.ts dictionaries (ka is type-checked against en)
  lib/
    api/                    auth, catalog, community, shopping, ai, admin, media repositories
    ingredientMatch.ts      ingredient normalization + recipe ranking (unit-tested)
    scaling.ts              servings scaling helpers (unit-tested)
    schemas.ts              Zod schemas + publish validation + AI response schemas
    demoStore.ts            localStorage demo backend (PBKDF2 demo accounts)
    supabase.ts             client + configuration detection
    ...                     errors, image compression, locale, shopping, utils, video
  pages/                    Home, Recipes, RecipeDetail, AiChef, Regions, RegionDetail, Videos,
                            MyKitchen, Favorites, ShoppingList, Login, Register, Profile, Premium, NotFound
  pages/admin/              AdminLayout, AdminOverview, AdminRecipes, AdminRecipeEditor, AdminComments, AdminUsage
  types/                    shared domain types
supabase/
  config.toml               CLI config (buckets, function settings)
  functions/ai-chef/        Deno Edge Function (Gemini proxy + quota)
  migrations/               0001_schema, 0002_rls, 0003_functions, 0004_storage
  seed.sql                  generated seed
```

---

## 10. Routes

| Route | Access |
| --- | --- |
| `/` | Public |
| `/recipes`, `/recipes/:slug` | Public |
| `/ai-chef` | Public (Modes B/C need sign-in + Supabase) |
| `/regions`, `/regions/:slug` | Public |
| `/videos` | Public |
| `/my-kitchen` | Public (guest view + signed-in hub) |
| `/login`, `/register`, `/premium` | Public |
| `/favorites`, `/shopping-list`, `/profile` | Signed-in users |
| `/admin`, `/admin/recipes`, `/admin/recipes/new`, `/admin/recipes/:id/edit`, `/admin/comments`, `/admin/usage` | Admin role |
| `*` | Not found |

Pages are code-split with `React.lazy`; Recharts is isolated in its own chunk and only loaded with the admin usage page.

---

## 11. Content model & scaling to 1,000+ recipes

- Recipes are normalized (translations, ingredient lines, steps as separate tables) with indexes on status, region, category, popularity, publish date, difficulty and GIN indexes on `dietary`/`seasonal`; catalog search/filter/sort/pagination runs in PostgreSQL via `search_recipes` so the browser never downloads the whole catalog.
- To extend the seed: add a file in `src/data/recipes/`, export it from `src/data/recipes/index.ts`, then run `npm run generate:seed` and `npm run generate:sitemap`.
- `public/sitemap.xml` lists the static routes plus seed recipes and regions. Recipes created later in the admin dashboard are not automatically added — wire a dynamic sitemap/regeneration step if you need them indexed. Replace the default `https://georgiankitchen.ai` origin via `VITE_SITE_URL` before generating.

---

## 12. Verification

- `npm run typecheck` — strict TypeScript, clean.
- `npm run lint` — ESLint 9, zero errors.
- `npm run test:coverage` — 126 unit tests across 9 files; coverage thresholds: statements ≥ 90%, branches ≥ 85%, functions ≥ 80%, lines ≥ 90% (current pure-logic coverage ≈ 98.5% statements / 94.9% branches).
- `npm run build` — production build of the SPA with lazy-loaded route chunks.
- `npm run verify` — runs typecheck → lint → test → build in one command.
- `npm run generate:seed` / `npm run generate:sitemap` — regenerate `supabase/seed.sql` and `public/sitemap.xml`.

CI: `.github/workflows/ci.yml` runs lint, typecheck, coverage tests and build on Node 20 for pushes to `main`/`master` and all pull requests.

Not verifiable in this environment: executing the SQL migrations against a live PostgreSQL/Supabase instance and deploying/running the Deno Edge Function (no Docker, Supabase CLI or Deno available here). The SQL and function are written against the exact client contracts in `src/lib/api/*`.

---

## 13. Known limitations / honest notes

- **No payments.** Premium is a plan comparison page; in Supabase mode it records early-access interest only.
- **Demo mode is not production auth.** Local accounts and data live in `localStorage` and are per-browser.
- **AI Modes B/C need Supabase + a Gemini key.** Without them the AI Chef gracefully reports that generation is not configured while Mode A keeps working.
- **Seed photos are not bundled.** Original SVG illustrations stand in for photos until licensed images are uploaded.
- **Admin AI-usage charts in demo mode are illustrative** and labelled as such; Supabase mode shows real rows from the RPCs.
- **Email confirmation / password reset** depend on your Supabase Auth email settings; demo mode has no email transport.
- This is analysis and cooking education content, not financial, medical or nutritional advice.
