-- A paused room: students can still read their work, but the database itself refuses anything new
-- or changed, whatever the app or an old open page tries to send.

-- Is the caller a student whose room is open? Same rules as the other helpers in "private":
-- answers only about the caller, fixed empty search_path, not reachable through the Data API.
create function private.my_room_is_open() returns boolean
  language sql stable security definer set search_path = ''
  as $$
    select exists (
      select 1 from public.students s
      join public.rooms r on r.id = s.room_id
      where s.user_id = (select auth.uid()) and r.status = 'open'
    )
  $$;
revoke execute on function private.my_room_is_open() from public;
grant execute on function private.my_room_is_open() to authenticated;

-- RESTRICTIVE policies are an extra condition: the existing "own rows only" policies must allow
-- the write AND the room must be open. They cover insert and update only, so reading is untouched.
-- (Paused: an insert is an error; an update finds no row to change.)
create policy "progress_insert_open_room" on public.progress as restrictive for insert
  to authenticated with check ((select private.my_room_is_open()));
create policy "progress_update_open_room" on public.progress as restrictive for update
  to authenticated using ((select private.my_room_is_open())) with check ((select private.my_room_is_open()));

create policy "choices_insert_open_room" on public.choices as restrictive for insert
  to authenticated with check ((select private.my_room_is_open()));
create policy "choices_update_open_room" on public.choices as restrictive for update
  to authenticated using ((select private.my_room_is_open())) with check ((select private.my_room_is_open()));

create policy "prompt_answers_insert_open_room" on public.prompt_answers as restrictive for insert
  to authenticated with check ((select private.my_room_is_open()));
create policy "prompt_answers_update_open_room" on public.prompt_answers as restrictive for update
  to authenticated using ((select private.my_room_is_open())) with check ((select private.my_room_is_open()));

-- Quiz results can never be updated by a student (no grant). The update policy is here so that
-- stays true in a paused room even if a later migration allows updates.
create policy "quiz_results_insert_open_room" on public.quiz_results as restrictive for insert
  to authenticated with check ((select private.my_room_is_open()));
create policy "quiz_results_update_open_room" on public.quiz_results as restrictive for update
  to authenticated using ((select private.my_room_is_open())) with check ((select private.my_room_is_open()));

create policy "founder_plans_insert_open_room" on public.founder_plans as restrictive for insert
  to authenticated with check ((select private.my_room_is_open()));
create policy "founder_plans_update_open_room" on public.founder_plans as restrictive for update
  to authenticated using ((select private.my_room_is_open())) with check ((select private.my_room_is_open()));
