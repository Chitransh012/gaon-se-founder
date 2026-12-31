-- When was a student last playing? Shown to their teacher on the room dashboard.

alter table public.students add column last_active_at timestamptz not null default now();
-- Students who joined before this column existed: the time they joined is the best we know.
update public.students set last_active_at = created_at;

-- Readable like the student's other public columns (row-level security still picks the rows).
-- No update grant: only the function below changes it, so nobody can write a made-up time.
grant select (last_active_at) on public.students to anon, authenticated;

-- The app calls this as the signed-in student whenever they open a page. It can only touch the
-- caller's own row, takes no input, and writes at most once a minute.
create function public.student_seen() returns void
  language sql volatile security definer set search_path = ''
  as $$
    update public.students s set last_active_at = now()
    where s.user_id = (select auth.uid()) and s.last_active_at < now() - interval '1 minute'
  $$;
revoke execute on function public.student_seen() from public, anon;
grant execute on function public.student_seen() to authenticated;
