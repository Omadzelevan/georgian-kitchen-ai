-- ============================================================================
-- Georgian Kitchen AI — 0003_functions.sql
-- RPC functions used by the SPA and the ai-chef Edge Function.
--   * search_recipes(...)        — catalog search / filter / sort / pagination
--   * consume_ai_quota(p_mode)   — atomic daily quota check + reservation
--   * finalize_ai_usage(...)     — completes a reservation with usage metadata
--   * admin_ai_usage(p_limit)    — admin usage log
--   * admin_ai_usage_daily(...)  — admin daily aggregates for charts
-- ============================================================================

-- ----------------------------------------------------------------------------
-- search_recipes
-- Parameter names and the (id, total) row shape are part of the client contract
-- (src/lib/api/catalog.ts -> queryRecipes).
-- ----------------------------------------------------------------------------
create or replace function public.search_recipes(
  p_q text default null,
  p_region text default null,
  p_category text default null,
  p_difficulty text default null,
  p_max_time integer default null,
  p_diet text default null,
  p_season text default null,
  p_has_video boolean default null,
  p_sort text default 'popular',
  p_limit integer default 9,
  p_offset integer default 0
)
returns table (id uuid, total bigint)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      r.id,
      r.popularity,
      r.rating_avg,
      r.rating_count,
      r.difficulty,
      r.dietary,
      r.seasonal,
      (r.prep_minutes + r.cook_minutes) as total_minutes,
      coalesce(r.published_at, r.created_at) as sort_date,
      (r.video_url is not null and length(trim(r.video_url)) > 0) as has_video,
      rg.slug as region_slug,
      c.slug as category_slug,
      lower(concat_ws(' ',
        (select string_agg(t.title || ' ' || t.summary || ' ' || t.intro, ' ')
           from public.recipe_translations t where t.recipe_id = r.id),
        rg.slug, rg.name_ka, rg.name_en,
        c.slug, c.name_ka, c.name_en,
        (select string_agg(i.name_ka || ' ' || i.name_en || ' ' || array_to_string(i.aliases, ' '), ' ')
           from public.recipe_ingredients ri
           join public.ingredients i on i.id = ri.ingredient_id
          where ri.recipe_id = r.id)
      )) as haystack
    from public.recipes r
    join public.regions rg on rg.id = r.region_id
    join public.categories c on c.id = r.category_id
    where r.status = 'published'
  ),
  filtered as (
    select *
    from base b
    where (p_region is null or p_region = '' or b.region_slug = p_region)
      and (p_category is null or p_category = '' or b.category_slug = p_category)
      and (p_difficulty is null or p_difficulty = '' or b.difficulty = p_difficulty)
      and (p_max_time is null or p_max_time <= 0 or b.total_minutes <= p_max_time)
      and (p_diet is null or p_diet = '' or p_diet = any (b.dietary))
      and (p_season is null or p_season = '' or p_season = any (b.seasonal))
      and (p_has_video is null or b.has_video = p_has_video)
      and (
        p_q is null
        or trim(p_q) = ''
        or not exists (
          select 1
          from unnest(regexp_split_to_array(lower(trim(p_q)), '\s+')) as term
          where term <> '' and b.haystack not like '%' || term || '%'
        )
      )
  )
  select f.id, count(*) over () as total
  from filtered f
  order by
    case when p_sort = 'newest' then f.sort_date end desc nulls last,
    case when p_sort = 'quickest' then f.total_minutes end asc nulls last,
    case when p_sort = 'rating' then f.rating_avg * ln(1 + f.rating_count) end desc nulls last,
    f.popularity desc,
    f.sort_date desc
  limit greatest(1, least(coalesce(p_limit, 9), 60))
  offset greatest(0, coalesce(p_offset, 0));
$$;

revoke all on function public.search_recipes(text, text, text, text, integer, text, text, boolean, text, integer, integer) from public;
grant execute on function public.search_recipes(text, text, text, text, integer, text, text, boolean, text, integer, integer) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- consume_ai_quota
-- Atomically checks the caller's rolling 24-hour quota (free 5 / premium 50),
-- logs a rate-limited row when exhausted, or reserves a 'pending' row for an
-- allowed request. Returns jsonb:
--   { allowed, used, limit, plan, reservation_id }
-- ----------------------------------------------------------------------------
create or replace function public.consume_ai_quota(p_mode public.ai_mode)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_plan text;
  v_limit integer;
  v_used integer;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
  if p_mode not in ('suggest', 'recognize') then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  select coalesce(p.plan, 'free') into v_plan from public.profiles p where p.id = v_uid;
  v_plan := coalesce(v_plan, 'free');
  v_limit := case when v_plan = 'premium' then 50 else 5 end;

  -- Serialise concurrent requests from the same user.
  perform pg_advisory_xact_lock(hashtext('ai_quota:' || v_uid::text));

  select count(*)::integer into v_used
  from public.ai_usage u
  where u.user_id = v_uid
    and u.mode in ('suggest', 'recognize')
    and u.status <> 'rate_limited'
    and coalesce(u.error_code, '') <> 'pending'
    and u.created_at > now() - interval '24 hours';

  if v_used >= v_limit then
    insert into public.ai_usage (user_id, mode, status, error_code)
    values (v_uid, p_mode, 'rate_limited', 'quota_exceeded');
    return jsonb_build_object(
      'allowed', false,
      'used', v_used,
      'limit', v_limit,
      'plan', v_plan,
      'reservation_id', null
    );
  end if;

  insert into public.ai_usage (user_id, mode, status, error_code)
  values (v_uid, p_mode, 'error', 'pending')
  returning id into v_id;

  return jsonb_build_object(
    'allowed', true,
    'used', v_used + 1,
    'limit', v_limit,
    'plan', v_plan,
    'reservation_id', v_id
  );
end;
$$;

revoke all on function public.consume_ai_quota(public.ai_mode) from public, anon;
grant execute on function public.consume_ai_quota(public.ai_mode) to authenticated;

-- ----------------------------------------------------------------------------
-- finalize_ai_usage
-- Completes a reservation created by consume_ai_quota for the calling user.
-- ----------------------------------------------------------------------------
create or replace function public.finalize_ai_usage(
  p_id uuid,
  p_status public.ai_usage_status,
  p_model text default null,
  p_prompt_tokens integer default null,
  p_completion_tokens integer default null,
  p_total_tokens integer default null,
  p_latency_ms integer default null,
  p_locale text default null,
  p_error_code text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
  if p_status = 'success' and p_error_code is not null then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  update public.ai_usage u
  set status = p_status,
      model = left(p_model, 80),
      prompt_tokens = greatest(0, p_prompt_tokens),
      completion_tokens = greatest(0, p_completion_tokens),
      total_tokens = greatest(0, p_total_tokens),
      latency_ms = greatest(0, p_latency_ms),
      locale = case when p_locale in ('ka', 'en') then p_locale else null end,
      error_code = left(p_error_code, 60)
  where u.id = p_id
    and u.user_id = v_uid
    and u.error_code = 'pending';
end;
$$;

revoke all on function public.finalize_ai_usage(uuid, public.ai_usage_status, text, integer, integer, integer, integer, text, text) from public, anon;
grant execute on function public.finalize_ai_usage(uuid, public.ai_usage_status, text, integer, integer, integer, integer, text, text) to authenticated;

-- ----------------------------------------------------------------------------
-- admin_ai_usage
-- Recent AI usage rows (admins only). Pending reservations are hidden.
-- ----------------------------------------------------------------------------
create or replace function public.admin_ai_usage(p_limit integer default 60)
returns table (
  id uuid,
  user_id uuid,
  user_email text,
  mode public.ai_mode,
  status public.ai_usage_status,
  model text,
  total_tokens integer,
  latency_ms integer,
  locale text,
  error_code text,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'permission denied: admin only' using errcode = '42501';
  end if;

  return query
  select u.id,
         u.user_id,
         p.email as user_email,
         u.mode,
         u.status,
         u.model,
         u.total_tokens,
         u.latency_ms,
         u.locale,
         u.error_code,
         u.created_at
  from public.ai_usage u
  left join public.profiles p on p.id = u.user_id
  where coalesce(u.error_code, '') <> 'pending'
  order by u.created_at desc
  limit greatest(1, least(coalesce(p_limit, 60), 500));
end;
$$;

revoke all on function public.admin_ai_usage(integer) from public, anon;
grant execute on function public.admin_ai_usage(integer) to authenticated;

-- ----------------------------------------------------------------------------
-- admin_ai_usage_daily
-- Daily aggregates for the admin dashboard (admins only).
-- ----------------------------------------------------------------------------
create or replace function public.admin_ai_usage_daily(p_days integer default 14)
returns table (
  day date,
  "match" integer,
  suggest integer,
  recognize integer,
  errors integer,
  tokens bigint
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 14), 60));
  v_start date := (now() at time zone 'UTC')::date - (v_days - 1);
begin
  if not public.is_admin() then
    raise exception 'permission denied: admin only' using errcode = '42501';
  end if;

  return query
  with days as (
    select generate_series(v_start, (now() at time zone 'UTC')::date, interval '1 day')::date as day
  ),
  agg as (
    select
      (u.created_at at time zone 'UTC')::date as day,
      count(*) filter (where u.mode = 'match' and u.status = 'success')::integer as match_count,
      count(*) filter (where u.mode = 'suggest' and u.status = 'success')::integer as suggest_count,
      count(*) filter (where u.mode = 'recognize' and u.status = 'success')::integer as recognize_count,
      count(*) filter (where u.status in ('error', 'rate_limited'))::integer as error_count,
      coalesce(sum(u.total_tokens) filter (where u.status = 'success'), 0)::bigint as token_sum
    from public.ai_usage u
    where coalesce(u.error_code, '') <> 'pending'
      and u.created_at >= (v_start::timestamp at time zone 'UTC')
    group by 1
  )
  select d.day,
         coalesce(a.match_count, 0) as "match",
         coalesce(a.suggest_count, 0) as suggest,
         coalesce(a.recognize_count, 0) as recognize,
         coalesce(a.error_count, 0) as errors,
         coalesce(a.token_sum, 0) as tokens
  from days d
  left join agg a on a.day = d.day
  order by d.day asc;
end;
$$;

revoke all on function public.admin_ai_usage_daily(integer) from public, anon;
grant execute on function public.admin_ai_usage_daily(integer) to authenticated;
