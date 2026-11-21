-- WealthOS profile photos — Supabase Storage bucket for avatars.
--
-- How to run this (once, in the Supabase dashboard):
--   1. Open the SQL Editor, paste this whole file, and press Run.
--   2. That's it — the app uploads each user's photo to a folder
--      named after their own user id, and anyone can view the photos
--      (they are profile pictures).
--
-- A user can only upload / replace / delete files inside their own
-- folder. Photos are public-readable so the app can show them
-- without a signed URL.

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Public read: anyone can view avatar photos.
drop policy if exists "Anyone can view avatars" on storage.objects;
create policy "Anyone can view avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Upload: only the signed-in owner, only inside their own folder.
drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Replace / delete: same rule as upload.
drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar"
  on storage.objects for delete
  using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
