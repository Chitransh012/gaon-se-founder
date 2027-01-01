-- Founder plans are made and saved by the server only (service_role, lib/coach/records.ts).
-- Until now a student could send a made-up plan, or a made-up AI summary, straight to the Data API.
-- Two locks: no permission to write, and no policy that would allow it. Reading doesn't change.
revoke insert, update, delete on public.founder_plans from anon, authenticated;
-- Column permissions are listed too, because that is how they were given.
revoke insert (student_id, plan, missions, completed_at), update (plan, missions, completed_at)
  on public.founder_plans from authenticated;
drop policy "founder_plans_insert_own" on public.founder_plans;
drop policy "founder_plans_update_own" on public.founder_plans;
-- The two restrictive "open room" policies stay: they only ever say no.
