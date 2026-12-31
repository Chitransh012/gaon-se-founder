-- Students, plus the small helper functions every policy from here on uses.
--
-- Why helpers: a policy on one table that reads another table runs that table's policies too.
-- If those policies read back, Postgres stops with "infinite recursion detected in policy".
-- The helpers are SECURITY DEFINER, so they read rooms/students without running their policies,
-- and dependencies only go one way: rooms -> students -> the child tables.
-- They live in the "private" schema, which the Data API does not serve (no /rest/rpc call),
-- have a fixed empty search_path with every name schema-qualified, and each one answers only
-- about the signed-in caller (auth.uid()) or about demo rooms.

create table public.students (
  id         uuid primary key default gen_random_uuid(),
  -- The student's sign-in user. Null only for sample students seeded into demo rooms,
  -- which nobody signs in as. One student row per user.
  user_id    text unique references auth."user"(id) on delete cascade,
  room_id    uuid not null references public.rooms(id) on delete cascade,
  nickname   text not null check (char_length(btrim(nickname)) between 1 and 40),
  avatar     text check (char_length(avatar) <= 40),
  -- Only a hash of the 4-digit PIN (scrypt/argon2 from server code). The length check makes it
  -- impossible to store the bare PIN by mistake. No client role can read or write this column.
  pin_hash   text not null check (char_length(pin_hash) >= 32),
  created_at timestamptz not null default now(),
  constraint students_room_nickname_key unique (room_id, nickname)
);
-- room_id is indexed by students_room_nickname_key (it starts with room_id);
-- user_id by its unique constraint.

create schema private;

-- The caller's own student id (null if the caller is not a student).
create function private.my_student_id() returns uuid
  language sql stable security definer set search_path = ''
  as $$ select s.id from public.students s where s.user_id = (select auth.uid()) $$;

-- Rooms the caller teaches. Same rule as is_teacher_of_room(room_id), written as a list so a
-- policy runs it once per query instead of once per row.
create function private.teacher_room_ids() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$ select r.id from public.rooms r where r.teacher_id = (select auth.uid()) $$;

-- Students in rooms the caller teaches (is_teacher_of_student(student_id), as a list).
create function private.teacher_student_ids() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$
    select s.id from public.students s
    join public.rooms r on r.id = s.room_id
    where r.teacher_id = (select auth.uid())
  $$;

-- Demo rooms and the students in them, for signed-out visitors.
create function private.demo_room_ids() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$ select r.id from public.rooms r where r.is_demo $$;

create function private.demo_student_ids() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$
    select s.id from public.students s
    join public.rooms r on r.id = s.room_id
    where r.is_demo
  $$;

-- New functions are executable by everyone by default: take that away, then grant each
-- one only to the role whose policies call it.
revoke execute on all functions in schema private from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.my_student_id(), private.teacher_room_ids(), private.teacher_student_ids()
  to authenticated;
grant execute on function private.demo_room_ids(), private.demo_student_ids() to anon;

alter table public.students enable row level security;

-- A student sees their own row; a teacher sees the students in her rooms.
create policy "students_select" on public.students for select
  to authenticated using (
    user_id = (select auth.uid())
    or room_id in (select private.teacher_room_ids())
  );
create policy "students_select_demo" on public.students for select
  to anon using (room_id in (select private.demo_room_ids()));
-- A student can change their own nickname and avatar.
create policy "students_update_own" on public.students for update
  to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- A teacher can remove a student from her room (their data goes with them).
create policy "students_delete_teacher" on public.students for delete
  to authenticated using (room_id in (select private.teacher_room_ids()));
-- No insert policy: joining a room goes through server code, which checks the room code,
-- hashes the PIN and inserts the row as service_role.

-- Column grants keep pin_hash and user_id out of every client read and write.
-- (So clients must name columns: select=* on students is refused.)
grant select (id, room_id, nickname, avatar, created_at) on public.students to anon, authenticated;
grant update (nickname, avatar), delete on public.students to authenticated;
