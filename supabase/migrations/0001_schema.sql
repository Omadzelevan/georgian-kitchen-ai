-- ============================================================================
-- Georgian Kitchen AI — 0001_schema.sql
-- Core tables, enums, constraints, indexes and triggers.
-- Run order: 0001_schema -> 0002_rls -> 0003_functions -> 0004_storage -> seed.sql
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Enums
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.recipe_status as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.comment_status as enum ('published', 'pending', 'hidden');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ai_mode as enum ('match', 'suggest', 'recognize');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ai_usage_status as enum ('success', 'error', 'rate_limited');
exception when duplicate_object then null; end $$;

-- Shared CHECK definitions used by several tables.
-- unit: g | kg | ml | l | piece | clove | tbsp | tsp | pinch | bunch | sprig | cup | to_taste

-- ----------------------------------------------------------------------------
-- updated_at helper
-- ----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default 'Guest',
  role text not null default 'user' check (role in ('user', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  preferred_locale text not null default 'ka' check (preferred_locale in ('ka', 'en')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_created_at_idx on public.profiles (created_at desc);

-- ----------------------------------------------------------------------------
-- Reference tables: regions, categories, ingredients
-- ----------------------------------------------------------------------------
create table if not exists public.regions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_ka text not null,
  name_en text not null,
  tagline_ka text not null default '',
  tagline_en text not null default '',
  description_ka text not null default '',
  description_en text not null default '',
  image_url text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_ka text not null,
  name_en text not null,
  description_ka text not null default '',
  description_en text not null default '',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_ka text not null,
  name_en text not null,
  aliases text[] not null default '{}'::text[],
  category text not null default 'other'
    check (category in ('pantry', 'produce', 'dairy', 'meat', 'spice', 'grain', 'other')),
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists ingredients_category_idx on public.ingredients (category);

-- ----------------------------------------------------------------------------
-- recipes + child tables
-- ----------------------------------------------------------------------------
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  status public.recipe_status not null default 'draft',
  is_sample boolean not null default false,
  region_id uuid not null references public.regions (id) on delete restrict,
  category_id uuid not null references public.categories (id) on delete restrict,
  difficulty text not null default 'easy' check (difficulty in ('easy', 'medium', 'hard')),
  prep_minutes integer not null default 0 check (prep_minutes >= 0 and prep_minutes <= 2000),
  cook_minutes integer not null default 0 check (cook_minutes >= 0 and cook_minutes <= 4000),
  base_servings integer not null default 2 check (base_servings between 1 and 50),
  dietary text[] not null default '{}'::text[]
    check (dietary <@ array['vegetarian', 'vegan', 'gluten_free', 'dairy_free']::text[]),
  seasonal text[] not null default '{}'::text[]
    check (seasonal <@ array['winter', 'spring', 'summer', 'autumn']::text[]),
  image_url text,
  video_url text,
  video_title_ka text,
  video_title_en text,
  video_credit text,
  rating_avg numeric(3, 2) not null default 0 check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  popularity integer not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists recipes_status_idx on public.recipes (status);
create index if not exists recipes_region_idx on public.recipes (region_id);
create index if not exists recipes_category_idx on public.recipes (category_id);
create index if not exists recipes_popularity_idx on public.recipes (popularity desc);
create index if not exists recipes_published_at_idx on public.recipes (published_at desc);
create index if not exists recipes_difficulty_idx on public.recipes (difficulty);
create index if not exists recipes_dietary_gin_idx on public.recipes using gin (dietary);
create index if not exists recipes_seasonal_gin_idx on public.recipes using gin (seasonal);

create table if not exists public.recipe_translations (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  locale text not null check (locale in ('ka', 'en')),
  title text not null default '',
  summary text not null default '',
  intro text not null default '',
  tips text[] not null default '{}'::text[],
  unique (recipe_id, locale)
);

create index if not exists recipe_translations_recipe_idx on public.recipe_translations (recipe_id);
create index if not exists recipe_translations_title_idx on public.recipe_translations using gin (to_tsvector('simple', title));

create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  ingredient_id uuid not null references public.ingredients (id) on delete restrict,
  quantity numeric(10, 2) not null default 0 check (quantity >= 0),
  unit text not null default 'g'
    check (unit in ('g', 'kg', 'ml', 'l', 'piece', 'clove', 'tbsp', 'tsp', 'pinch', 'bunch', 'sprig', 'cup', 'to_taste')),
  note_ka text,
  note_en text,
  group_ka text,
  group_en text,
  is_optional boolean not null default false,
  is_key boolean not null default false,
  position integer not null default 1,
  unique (recipe_id, position)
);

create index if not exists recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id);
create index if not exists recipe_ingredients_ingredient_idx on public.recipe_ingredients (ingredient_id);

create table if not exists public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  position integer not null check (position >= 1),
  text_ka text not null default '',
  text_en text not null default '',
  image_url text,
  timer_seconds integer check (timer_seconds is null or (timer_seconds >= 0 and timer_seconds <= 86400)),
  unique (recipe_id, position)
);

create index if not exists recipe_steps_recipe_idx on public.recipe_steps (recipe_id);

create table if not exists public.recipe_media (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  url text not null,
  alt_ka text,
  alt_en text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists recipe_media_recipe_idx on public.recipe_media (recipe_id);

-- ----------------------------------------------------------------------------
-- Community: favorites, ratings, comments
-- ----------------------------------------------------------------------------
create table if not exists public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create index if not exists favorites_recipe_idx on public.favorites (recipe_id);
create index if not exists favorites_user_created_idx on public.favorites (user_id, created_at desc);

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (recipe_id, user_id)
);

create index if not exists ratings_recipe_idx on public.ratings (recipe_id);
create index if not exists ratings_user_idx on public.ratings (user_id);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  author_name text not null,
  body text not null check (char_length(body) between 2 and 2000),
  status public.comment_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists comments_recipe_idx on public.comments (recipe_id, created_at desc);
create index if not exists comments_status_idx on public.comments (status);
create index if not exists comments_user_idx on public.comments (user_id);

-- ----------------------------------------------------------------------------
-- Shopping lists
-- ----------------------------------------------------------------------------
create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shopping_lists_user_idx on public.shopping_lists (user_id, created_at);

create table if not exists public.shopping_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.shopping_lists (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name_ka text not null,
  name_en text not null,
  quantity numeric(10, 2) check (quantity is null or (quantity >= 0 and quantity <= 100000)),
  unit text check (unit is null or unit in ('g', 'kg', 'ml', 'l', 'piece', 'clove', 'tbsp', 'tsp', 'pinch', 'bunch', 'sprig', 'cup', 'to_taste')),
  checked boolean not null default false,
  recipe_slug text,
  created_at timestamptz not null default now()
);

create index if not exists shopping_list_items_list_idx on public.shopping_list_items (list_id, created_at);
create index if not exists shopping_list_items_user_idx on public.shopping_list_items (user_id);

-- ----------------------------------------------------------------------------
-- AI Chef: usage log, saved suggestions, premium early-access requests
-- ----------------------------------------------------------------------------
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode public.ai_mode not null,
  status public.ai_usage_status not null default 'success',
  model text,
  prompt_tokens integer check (prompt_tokens is null or prompt_tokens >= 0),
  completion_tokens integer check (completion_tokens is null or completion_tokens >= 0),
  total_tokens integer check (total_tokens is null or total_tokens >= 0),
  latency_ms integer check (latency_ms is null or latency_ms >= 0),
  locale text,
  error_code text,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx on public.ai_usage (user_id, created_at desc);
create index if not exists ai_usage_created_idx on public.ai_usage (created_at desc);
create index if not exists ai_usage_mode_idx on public.ai_usage (mode);

create table if not exists public.ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  locale text not null default 'ka' check (locale in ('ka', 'en')),
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_suggestions_user_idx on public.ai_suggestions (user_id, created_at desc);

-- user_id is the primary key so PostgREST upserts without an explicit conflict target work.
create table if not exists public.premium_requests (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- updated_at triggers
-- ----------------------------------------------------------------------------
drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists recipes_touch_updated_at on public.recipes;
create trigger recipes_touch_updated_at
  before update on public.recipes
  for each row execute function public.touch_updated_at();

drop trigger if exists comments_touch_updated_at on public.comments;
create trigger comments_touch_updated_at
  before update on public.comments
  for each row execute function public.touch_updated_at();

drop trigger if exists ratings_touch_updated_at on public.ratings;
create trigger ratings_touch_updated_at
  before update on public.ratings
  for each row execute function public.touch_updated_at();

drop trigger if exists shopping_lists_touch_updated_at on public.shopping_lists;
create trigger shopping_lists_touch_updated_at
  before update on public.shopping_lists
  for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- Auth trigger: create a profile row for every new auth user
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, preferred_locale)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, 'guest'), '@', 1)),
    case when new.raw_user_meta_data ->> 'preferred_locale' = 'en' then 'en' else 'ka' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Protect privileged profile columns (role, plan, email) from self-service edits
-- ----------------------------------------------------------------------------
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Service role / SQL editor (auth.uid() is null) and admins may change anything.
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.plan := old.plan;
    new.email := old.email;
    new.id := old.id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_columns on public.profiles;
create trigger profiles_protect_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ----------------------------------------------------------------------------
-- Ratings: keep recipes.rating_avg / rating_count in sync
-- ----------------------------------------------------------------------------
create or replace function public.recalculate_recipe_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recipe_id uuid;
begin
  v_recipe_id := case when tg_op = 'DELETE' then old.recipe_id else new.recipe_id end;

  update public.recipes r
  set rating_avg = coalesce(agg.avg_score, 0),
      rating_count = coalesce(agg.cnt, 0)
  from (
    select round(avg(score)::numeric, 2) as avg_score, count(*)::integer as cnt
    from public.ratings
    where recipe_id = v_recipe_id
  ) agg
  where r.id = v_recipe_id;

  if tg_op = 'UPDATE' and old.recipe_id is distinct from new.recipe_id then
    update public.recipes r
    set rating_avg = coalesce(agg.avg_score, 0),
        rating_count = coalesce(agg.cnt, 0)
    from (
      select round(avg(score)::numeric, 2) as avg_score, count(*)::integer as cnt
      from public.ratings
      where recipe_id = old.recipe_id
    ) agg
    where r.id = old.recipe_id;
  end if;

  return null;
end;
$$;

drop trigger if exists ratings_recalculate on public.ratings;
create trigger ratings_recalculate
  after insert or update or delete on public.ratings
  for each row execute function public.recalculate_recipe_rating();
