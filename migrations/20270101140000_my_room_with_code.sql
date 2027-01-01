-- The student's map shows the room code, so a classmate or the student can use it to join again.
-- It is the code this student typed to join; still nothing about any other room.
-- A function's result columns can't be changed in place, so it is made again with the same rules.

drop function public.my_room();
create function public.my_room() returns table (name text, status text, code text)
  language sql stable security definer set search_path = ''
  as $$
    select r.name, r.status, r.code from public.rooms r
    join public.students s on s.room_id = r.id
    where s.user_id = (select auth.uid())
  $$;
revoke execute on function public.my_room() from public, anon;
grant execute on function public.my_room() to authenticated;
