-- Amplify does not let signed-in users run new functions unless it is granted.
-- The access policies on profiles, members and admins call these.
grant execute on function public.is_owner() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.my_role() to authenticated;
