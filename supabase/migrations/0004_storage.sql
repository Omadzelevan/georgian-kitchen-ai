-- ============================================================================
-- Georgian Kitchen AI — 0004_storage.sql
-- Public `recipe-media` bucket for recipe photos (uploaded from the admin
-- recipe editor) plus storage.objects policies:
--   * anyone can read files in the bucket
--   * only admins can upload / replace / delete files
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipe-media',
  'recipe-media',
  true,
  5242880, -- 5 MiB, mirrors MEDIA_IMAGE_MAX_BYTES in src/lib/schemas.ts
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public read: recipe photos are shown to anonymous visitors on the catalog.
drop policy if exists recipe_media_public_read on storage.objects;
create policy recipe_media_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'recipe-media');

-- Admin-only writes.
drop policy if exists recipe_media_admin_insert on storage.objects;
create policy recipe_media_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'recipe-media' and public.is_admin());

drop policy if exists recipe_media_admin_update on storage.objects;
create policy recipe_media_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'recipe-media' and public.is_admin())
  with check (bucket_id = 'recipe-media' and public.is_admin());

drop policy if exists recipe_media_admin_delete on storage.objects;
create policy recipe_media_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'recipe-media' and public.is_admin());
