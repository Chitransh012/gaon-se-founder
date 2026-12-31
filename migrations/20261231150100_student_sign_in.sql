-- Student join and sign-in: one spelling per nickname, a limit on PIN guessing, and a way for a
-- student to read their own room's name and status.

-- ---------- 1. Nicknames: "Arjun", "arjun" and " Arjun " are the same name in one room ----------
create function private.nickname_key(nickname text) returns text
  language sql immutable set search_path = ''
  as $$ select lower(regexp_replace(btrim(normalize(nickname, NFC)), '\s+', ' ', 'g')) $$;
revoke execute on function private.nickname_key(text) from public;
grant usage on schema private to service_role;
-- authenticated too: a student renaming themselves makes Postgres recompute the column as them.
grant execute on function private.nickname_key(text) to authenticated, service_role;

alter table public.students
  add column nickname_key text not null generated always as (private.nickname_key(nickname)) stored;
alter table public.students
  add constraint students_room_nickname_key_key unique (room_id, nickname_key);

-- ---------- 2. PIN tries ----------
-- Counted per room + nickname, whether or not that student exists, so a lock never reveals which
-- nicknames are real. Server code only: RLS is on, with no policy and no client grant.
create table public.student_login_attempts (
  room_id      uuid not null references public.rooms(id) on delete cascade,
  nickname_key text not null check (char_length(nickname_key) <= 80),
  tries        integer not null default 0,
  locked_until timestamptz,
  last_try_at  timestamptz not null default now(),
  primary key (room_id, nickname_key)
);
alter table public.student_login_attempts enable row level security;
revoke all on public.student_login_attempts from anon, authenticated;
grant select, insert, update, delete on public.student_login_attempts to service_role;

-- Called BEFORE the PIN is checked. It counts the try first and locks the row while it does, so
-- many requests at the same moment are counted one by one and can't slip past the limit.
-- Every 5th try starts a lock: 15 minutes, then 1 hour, then 24 hours each time.
-- A right PIN removes the row (student_login_clear), and so does a teacher's PIN reset.
--   allowed = false: locked, wait_seconds says how long; no student details are returned.
--   allowed = true:  check the PIN; wait_seconds is the lock that now applies if it is wrong.
-- No row at all: there is no such (non-demo) room.
create function public.student_login_begin(p_code text, p_nickname text)
  returns table (allowed boolean, wait_seconds integer, student_id uuid, user_id text, pin_hash text)
  language plpgsql volatile set search_path = ''
  as $$
declare
  v_room  uuid;
  v_key   text := private.nickname_key(p_nickname);
  v_tries integer;
  v_until timestamptz;
begin
  select r.id into v_room from public.rooms r where r.code = p_code and not r.is_demo;
  if v_room is null then
    return;
  end if;

  -- Forget counters nobody has touched for 30 days, so made-up nicknames don't pile up.
  delete from public.student_login_attempts a
    where a.room_id = v_room and a.last_try_at < now() - interval '30 days';

  insert into public.student_login_attempts (room_id, nickname_key) values (v_room, v_key)
    on conflict do nothing;
  select a.tries, a.locked_until into v_tries, v_until
    from public.student_login_attempts a
    where a.room_id = v_room and a.nickname_key = v_key
    for update;

  if v_until > now() then
    return query select false, ceil(extract(epoch from v_until - now()))::integer,
                        null::uuid, null::text, null::text;
    return;
  end if;

  v_tries := coalesce(v_tries, 0) + 1;
  v_until := case
    when v_tries % 5 <> 0 then null
    when v_tries = 5  then now() + interval '15 minutes'
    when v_tries = 10 then now() + interval '1 hour'
    else now() + interval '24 hours'
  end;
  update public.student_login_attempts a
    set tries = v_tries, locked_until = v_until, last_try_at = now()
    where a.room_id = v_room and a.nickname_key = v_key;

  return query
    select true, coalesce(ceil(extract(epoch from v_until - now())), 0)::integer, s.id, s.user_id, s.pin_hash
    from (select 1) one
    left join public.students s
      on s.room_id = v_room and s.nickname_key = v_key and s.user_id is not null;
end
$$;

create function public.student_login_clear(p_student_id uuid) returns void
  language sql volatile set search_path = ''
  as $$
    delete from public.student_login_attempts a using public.students s
    where s.id = p_student_id and a.room_id = s.room_id and a.nickname_key = s.nickname_key
  $$;

-- Functions are callable by everyone by default: take that away from both.
revoke execute on function public.student_login_begin(text, text), public.student_login_clear(uuid)
  from public, anon, authenticated;
grant execute on function public.student_login_begin(text, text), public.student_login_clear(uuid)
  to service_role;

-- ---------- 3. A student's own room ----------
-- Students can't read the rooms table. This gives the signed-in student just the name and status
-- of their own room (to show "paused"), and nothing about any other room.
create function public.my_room() returns table (name text, status text)
  language sql stable security definer set search_path = ''
  as $$
    select r.name, r.status from public.rooms r
    join public.students s on s.room_id = r.id
    where s.user_id = (select auth.uid())
  $$;
revoke execute on function public.my_room() from public, anon;
grant execute on function public.my_room() to authenticated;
