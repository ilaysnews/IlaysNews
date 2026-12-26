-- Tighten table grants: RLS is row filtering, not a substitute for SQL privileges.
revoke all on table public.articles from anon, authenticated;
grant select on table public.articles to anon, authenticated;
grant insert, update, delete on table public.articles to authenticated;

-- The approval allow-list is readable only by the signed-in user whose UUID is listed.
revoke all on table public.admin_users from anon, authenticated;
grant select on table public.admin_users to authenticated;

-- This pre-existing event-trigger helper should not be callable as an exposed RPC.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
