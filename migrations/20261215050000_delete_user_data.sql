-- Removes a deleted user's rows. Only the owner can run it, and never on themselves.
create function public.delete_user_data(target text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() or target = auth.uid() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  delete from public.designs where owner_id = target;
  delete from public.profiles where owner_id = target;
  delete from public.members where user_id = target; -- admins cascades
end
$$;
revoke all on function public.delete_user_data(text) from public, anon, authenticated;
grant execute on function public.delete_user_data(text) to authenticated;
