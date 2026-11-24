-- WealthOS — in-app account deletion (Google Play requirement).
--
-- The app's own code cannot delete an auth user: that needs the
-- service_role key, which must never ship in the app. Instead this
-- SECURITY DEFINER function lets a signed-in user delete ONLY their own
-- account. It runs with the function owner's rights, deletes the
-- caller's row from auth.users, and the ON DELETE CASCADE on
-- public.user_data removes their synced data row too.
--
-- Run once in the Supabase SQL Editor, then the Profile tab's
-- "Delete my account" button works (it calls this via supabase.rpc).
-- The user's profile photo in the "avatars" storage bucket is public
-- and per-user; the app deletes its own files separately where it can.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;
