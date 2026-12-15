-- One profile per signed-in user: contact and shipping details.
-- Never edit this file after it has been deployed; add a new migration instead.
create table public.profiles (
  owner_id   text primary key default auth.uid(),
  full_name  text not null check (char_length(btrim(full_name)) between 2 and 100 and char_length(full_name) <= 100),
  phone      text not null check (phone ~ '^[0-9]{10}$'),
  home_type  text not null check (home_type in ('house', 'apartment')),
  street     text not null check (char_length(btrim(street)) between 3 and 150 and char_length(street) <= 150),
  unit       text check (char_length(unit) <= 20),
  city       text not null check (char_length(btrim(city)) between 2 and 80 and char_length(city) <= 80),
  state      text not null check (state ~ '^[A-Z]{2}$'),
  zip        text not null check (zip ~ '^[0-9]{5}(-[0-9]{4})?$'),
  created_at timestamptz not null default now(),
  constraint apartment_needs_unit check (home_type <> 'apartment' or char_length(btrim(coalesce(unit, ''))) > 0)
);

alter table public.profiles enable row level security;

create policy "own_select" on public.profiles for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "own_insert" on public.profiles for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "own_update" on public.profiles for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

-- Signed-in users only. Clients can't choose or change the owner.
-- Start from nothing, so only the grants below apply.
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (full_name, phone, home_type, street, unit, city, state, zip) on public.profiles to authenticated;
grant update (full_name, phone, home_type, street, unit, city, state, zip) on public.profiles to authenticated;
