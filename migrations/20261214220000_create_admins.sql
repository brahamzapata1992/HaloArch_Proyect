-- Who has signed in, and who can see other people's data.
-- Never edit this file after it has been deployed; add a new migration instead.

-- The owner is the one Google account below. Nobody can be made owner from the app.
create function public.is_owner() returns boolean language sql stable set search_path = '' as $$
  select coalesce(
    lower(auth.email()) = 'brahamzapata1992@gmail.com'
    and (auth.jwt() ->> 'email_verified')::boolean,
    false)
$$;

-- One row per signed-in user. The email comes from the sign-in token, never from the browser.
create table public.members (
  user_id    text primary key default auth.uid(),
  email      text not null default auth.email(),
  name       text check (char_length(name) <= 100),
  created_at timestamptz not null default now()
);

create table public.admins (
  user_id    text primary key references public.members (user_id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.members enable row level security;
alter table public.admins enable row level security;

-- Each person sees their own admin row; the owner sees and changes all of them.
create policy "admins_select" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_owner()));
create policy "owner_adds_admin" on public.admins for insert to authenticated
  with check ((select public.is_owner()));
create policy "owner_removes_admin" on public.admins for delete to authenticated
  using ((select public.is_owner()));

create function public.is_admin() returns boolean language sql stable set search_path = '' as $$
  select public.is_owner()
    or exists (select 1 from public.admins a where a.user_id = auth.uid())
$$;

create function public.my_role() returns text language sql stable set search_path = '' as $$
  select case when public.is_owner() then 'owner' when public.is_admin() then 'admin' else 'user' end
$$;

create policy "members_select" on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "members_insert_self" on public.members for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Administrators can read every profile, but not change it.
create policy "admin_select" on public.profiles for select to authenticated
  using ((select public.is_admin()));

revoke all on public.members, public.admins from public, anon, authenticated;
grant select on public.members, public.admins to authenticated;
grant insert (name) on public.members to authenticated;
grant insert (user_id) on public.admins to authenticated;
grant delete on public.admins to authenticated;
