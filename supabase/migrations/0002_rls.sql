-- ============================================================================
-- Georgian Kitchen AI — 0002_rls.sql
-- Row Level Security helpers and policies.
--   * Public catalog: read-only for everyone, writes restricted to admins.
--   * User data (favorites, ratings, comments, shopping lists, AI data): owner-only.
--   * Comments can be moderated (status update / delete) by admins.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Admin helper. SECURITY DEFINER so policies can read profiles without recursion.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Enable RLS on every application table.
alter table public.profiles enable row level security;
alter table public.regions enable row level security;
alter table public.categories enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_translations enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_media enable row level security;
alter table public.favorites enable row level security;
alter table public.ratings enable row level security;
alter table public.comments enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_list_items enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_suggestions enable row level security;
alter table public.premium_requests enable row level security;

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select to anon, authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own_or_admin on public.profiles;
create policy profiles_update_own_or_admin on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin on public.profiles
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- Reference tables: public read, admin write
-- ----------------------------------------------------------------------------
drop policy if exists regions_select_all on public.regions;
create policy regions_select_all on public.regions
  for select to anon, authenticated using (true);
drop policy if exists regions_admin_insert on public.regions;
create policy regions_admin_insert on public.regions
  for insert to authenticated with check (public.is_admin());
drop policy if exists regions_admin_update on public.regions;
create policy regions_admin_update on public.regions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists regions_admin_delete on public.regions;
create policy regions_admin_delete on public.regions
  for delete to authenticated using (public.is_admin());

drop policy if exists categories_select_all on public.categories;
create policy categories_select_all on public.categories
  for select to anon, authenticated using (true);
drop policy if exists categories_admin_insert on public.categories;
create policy categories_admin_insert on public.categories
  for insert to authenticated with check (public.is_admin());
drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update on public.categories
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete on public.categories
  for delete to authenticated using (public.is_admin());

drop policy if exists ingredients_select_all on public.ingredients;
create policy ingredients_select_all on public.ingredients
  for select to anon, authenticated using (true);
drop policy if exists ingredients_admin_insert on public.ingredients;
create policy ingredients_admin_insert on public.ingredients
  for insert to authenticated with check (public.is_admin());
drop policy if exists ingredients_admin_update on public.ingredients;
create policy ingredients_admin_update on public.ingredients
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists ingredients_admin_delete on public.ingredients;
create policy ingredients_admin_delete on public.ingredients
  for delete to authenticated using (public.is_admin());

-- ----------------------------------------------------------------------------
-- recipes + children: published recipes are public, everything else is admin-only
-- ----------------------------------------------------------------------------
drop policy if exists recipes_select_published_or_admin on public.recipes;
create policy recipes_select_published_or_admin on public.recipes
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists recipes_admin_insert on public.recipes;
create policy recipes_admin_insert on public.recipes
  for insert to authenticated with check (public.is_admin());

drop policy if exists recipes_admin_update on public.recipes;
create policy recipes_admin_update on public.recipes
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists recipes_admin_delete on public.recipes;
create policy recipes_admin_delete on public.recipes
  for delete to authenticated using (public.is_admin());

-- Child tables share the same visibility rule: visible when the parent recipe is
-- published, or when the caller is an admin (who can read drafts in the editor).
do $$
declare
  tbl text;
begin
  foreach tbl in array array['recipe_translations', 'recipe_steps', 'recipe_ingredients', 'recipe_media'] loop
    execute format('drop policy if exists %I on public.%I', tbl || '_select_published_or_admin', tbl);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (
         exists (
           select 1 from public.recipes r
           where r.id = %I.recipe_id and (r.status = ''published'' or public.is_admin())
         )
       )',
      tbl || '_select_published_or_admin', tbl, tbl
    );
    execute format('drop policy if exists %I on public.%I', tbl || '_admin_insert', tbl);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (public.is_admin())',
      tbl || '_admin_insert', tbl
    );
    execute format('drop policy if exists %I on public.%I', tbl || '_admin_update', tbl);
    execute format(
      'create policy %I on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())',
      tbl || '_admin_update', tbl
    );
    execute format('drop policy if exists %I on public.%I', tbl || '_admin_delete', tbl);
    execute format(
      'create policy %I on public.%I for delete to authenticated using (public.is_admin())',
      tbl || '_admin_delete', tbl
    );
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- favorites (owner-only)
-- ----------------------------------------------------------------------------
drop policy if exists favorites_select_own on public.favorites;
create policy favorites_select_own on public.favorites
  for select to authenticated using (user_id = auth.uid());
drop policy if exists favorites_insert_own on public.favorites;
create policy favorites_insert_own on public.favorites
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists favorites_delete_own on public.favorites;
create policy favorites_delete_own on public.favorites
  for delete to authenticated using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- ratings (owner-only; summary is denormalised onto recipes by trigger)
-- ----------------------------------------------------------------------------
drop policy if exists ratings_select_own_or_admin on public.ratings;
create policy ratings_select_own_or_admin on public.ratings
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists ratings_insert_own on public.ratings;
create policy ratings_insert_own on public.ratings
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists ratings_update_own on public.ratings;
create policy ratings_update_own on public.ratings
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists ratings_delete_own on public.ratings;
create policy ratings_delete_own on public.ratings
  for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- comments (public read of published; authors insert/delete own; admins moderate)
-- ----------------------------------------------------------------------------
drop policy if exists comments_select_visible on public.comments;
create policy comments_select_visible on public.comments
  for select to anon, authenticated
  using (status = 'published' or user_id = auth.uid() or public.is_admin());

drop policy if exists comments_insert_own on public.comments;
create policy comments_insert_own on public.comments
  for insert to authenticated
  with check (user_id = auth.uid() and status in ('published', 'pending'));

drop policy if exists comments_update_admin on public.comments;
create policy comments_update_admin on public.comments
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists comments_delete_own_or_admin on public.comments;
create policy comments_delete_own_or_admin on public.comments
  for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- shopping lists (owner-only)
-- ----------------------------------------------------------------------------
drop policy if exists shopping_lists_select_own on public.shopping_lists;
create policy shopping_lists_select_own on public.shopping_lists
  for select to authenticated using (user_id = auth.uid());
drop policy if exists shopping_lists_insert_own on public.shopping_lists;
create policy shopping_lists_insert_own on public.shopping_lists
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists shopping_lists_update_own on public.shopping_lists;
create policy shopping_lists_update_own on public.shopping_lists
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists shopping_lists_delete_own on public.shopping_lists;
create policy shopping_lists_delete_own on public.shopping_lists
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists shopping_list_items_select_own on public.shopping_list_items;
create policy shopping_list_items_select_own on public.shopping_list_items
  for select to authenticated using (user_id = auth.uid());
drop policy if exists shopping_list_items_insert_own on public.shopping_list_items;
create policy shopping_list_items_insert_own on public.shopping_list_items
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.shopping_lists l where l.id = list_id and l.user_id = auth.uid())
  );
drop policy if exists shopping_list_items_update_own on public.shopping_list_items;
create policy shopping_list_items_update_own on public.shopping_list_items
  for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.shopping_lists l where l.id = list_id and l.user_id = auth.uid())
  );
drop policy if exists shopping_list_items_delete_own on public.shopping_list_items;
create policy shopping_list_items_delete_own on public.shopping_list_items
  for delete to authenticated using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- AI data
-- ----------------------------------------------------------------------------
-- ai_usage rows are written only through consume_ai_quota / finalize_ai_usage (SECURITY DEFINER).
drop policy if exists ai_usage_select_own_or_admin on public.ai_usage;
create policy ai_usage_select_own_or_admin on public.ai_usage
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists ai_suggestions_select_own on public.ai_suggestions;
create policy ai_suggestions_select_own on public.ai_suggestions
  for select to authenticated using (user_id = auth.uid());
drop policy if exists ai_suggestions_insert_own on public.ai_suggestions;
create policy ai_suggestions_insert_own on public.ai_suggestions
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists ai_suggestions_delete_own on public.ai_suggestions;
create policy ai_suggestions_delete_own on public.ai_suggestions
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists premium_requests_select_own_or_admin on public.premium_requests;
create policy premium_requests_select_own_or_admin on public.premium_requests
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists premium_requests_insert_own on public.premium_requests;
create policy premium_requests_insert_own on public.premium_requests
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists premium_requests_update_own on public.premium_requests;
create policy premium_requests_update_own on public.premium_requests
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
