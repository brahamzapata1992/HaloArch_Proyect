-- Saved captures of the arch preview. Read-only once saved, kept for 3 months.
-- Never edit this file after it has been deployed; add a new migration instead.
create table public.designs (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid(),
  image      text not null check (char_length(image) <= 300000 and image ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'),
  created_at timestamptz not null default now()
);
create index designs_owner_idx on public.designs (owner_id, created_at desc);
create index designs_created_idx on public.designs (created_at);

alter table public.designs enable row level security;

create policy "own_select" on public.designs for select to authenticated
  using ((select auth.uid()) = owner_id and created_at > now() - interval '3 months');
create policy "admin_select" on public.designs for select to authenticated
  using ((select public.is_admin()) and created_at > now() - interval '3 months');
create policy "own_insert" on public.designs for insert to authenticated
  with check ((select auth.uid()) = owner_id);

-- No update or delete from the app. The date and the owner can't be chosen.
revoke all on public.designs from public, anon, authenticated;
grant select on public.designs to authenticated;
grant insert (image) on public.designs to authenticated;

-- Each save also removes expired captures and keeps each person's newest 20.
create function public.designs_cleanup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.designs where created_at <= now() - interval '3 months';
  delete from public.designs where id in (
    select id from public.designs where owner_id = new.owner_id
    order by created_at desc, id offset 20);
  return null;
end
$$;
revoke all on function public.designs_cleanup() from public, anon, authenticated;
create trigger designs_cleanup after insert on public.designs
  for each row execute function public.designs_cleanup();
