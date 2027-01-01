-- The demo teacher's sample room. Everybody who tries the demo shares that account, so nobody may change the
-- room: no pausing, renaming or deleting, and no adding, removing or renaming its students or resetting their PINs.
-- is_demo is the room that signed-out visitors can read (/demo); is_sample is the room in the demo account.
-- Teachers have no permission to write either column: only the seed script (service_role) does.
alter table public.rooms add column is_sample boolean not null default false;

-- 1. Row-level security: for signed-in teachers these rows can't be changed, also not the demo room's.
create function private.locked_room_ids() returns setof uuid
  language sql stable security definer set search_path = ''
  as $$ select r.id from public.rooms r where r.is_sample or r.is_demo $$;
create function private.has_sample_room() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.rooms r where r.teacher_id = (select auth.uid()) and r.is_sample) $$;
revoke execute on function private.locked_room_ids(), private.has_sample_room() from public;
grant execute on function private.locked_room_ids(), private.has_sample_room() to authenticated;

create policy "rooms_update_not_locked" on public.rooms as restrictive for update
  to authenticated using (not (is_sample or is_demo));
create policy "rooms_delete_not_locked" on public.rooms as restrictive for delete
  to authenticated using (not (is_sample or is_demo));
create policy "students_delete_not_locked" on public.students as restrictive for delete
  to authenticated using (room_id not in (select private.locked_room_ids()));
-- The demo teacher's profile (the name in the header) stays too.
create policy "teacher_profiles_update_not_demo" on public.teacher_profiles as restrictive for update
  to authenticated using (not (select private.has_sample_room()));
create policy "teacher_profiles_delete_not_demo" on public.teacher_profiles as restrictive for delete
  to authenticated using (not (select private.has_sample_room()));

-- 2. Triggers, for the sample room only. Our server resets PINs and adds students as service_role, which skips
-- row-level security; a trigger it can't skip. They also stop the demo teacher's account from being deleted,
-- because its room would go with it. The seed script first sets is_sample to false.
create function private.protect_sample_room() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if tg_op = 'UPDATE' and not new.is_sample then
      return new;
    end if;
    raise exception 'The sample room can''t be changed' using errcode = '42501';
  end
  $$;
create trigger rooms_protect_sample before update or delete on public.rooms
  for each row when (old.is_sample) execute function private.protect_sample_room();

create function private.protect_sample_students() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    if exists (
      select 1 from public.rooms r
      where r.is_sample and (r.id = case when tg_op <> 'DELETE' then new.room_id end or r.id = case when tg_op <> 'INSERT' then old.room_id end)
    ) then
      raise exception 'The sample room''s students can''t be changed' using errcode = '42501';
    end if;
    return case when tg_op = 'DELETE' then old else new end;
  end
  $$;
create trigger students_protect_sample before insert or delete or update of room_id, user_id, nickname, avatar, pin_hash on public.students
  for each row execute function private.protect_sample_students();

revoke execute on function private.protect_sample_room(), private.protect_sample_students() from public;
