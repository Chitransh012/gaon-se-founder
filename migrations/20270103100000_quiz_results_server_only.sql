-- Quiz scores are worked out and saved by the server only (service_role, lib/coach/records.ts).
-- Until now a student could send a made-up score straight to the Data API.
-- Two locks: no permission to write, and no policy that would allow it. Reading doesn't change.
revoke insert, update, delete on public.quiz_results from anon, authenticated;
-- Column permissions are listed too, because that is how they were given.
revoke insert (student_id, phase, answers, score) on public.quiz_results from authenticated;
drop policy "quiz_results_insert_own" on public.quiz_results;
-- The two restrictive "open room" policies stay: they only ever say no.
