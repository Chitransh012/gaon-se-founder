-- The database's own clock, for /api/health. Anybody may call it: it reads no table and gives away
-- nothing but the time. Calling it also counts as using the backend, so the free plan doesn't pause it.

create function public.server_time() returns timestamptz
  language sql stable set search_path = ''
  as $$ select now() $$;

revoke execute on function public.server_time() from public, authenticated;
grant execute on function public.server_time() to anon;
