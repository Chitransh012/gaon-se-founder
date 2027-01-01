-- A daily limit of class reports for one teacher, all rooms together. The server asks for it only for the demo
-- teacher, whose account everybody shares: a limit per room alone could be passed by creating more rooms.

-- One row per teacher: their reports on the last day they asked for one (a day in India). It isn't tied to a
-- room, so deleting a room gives nothing back. Nobody but the function below can read or write it.
create table private.report_calls_per_teacher (
  teacher_id text primary key references auth."user"(id) on delete cascade,
  day        date not null,
  calls      integer not null check (calls >= 0)
);
alter table private.report_calls_per_teacher enable row level security;

-- The same function with one more limit. Left out or null: no limit per teacher.
drop function public.claim_class_report(uuid, integer, integer);
create function public.claim_class_report(p_room uuid, p_room_limit integer, p_daily_limit integer, p_teacher_limit integer default null) returns text
  language plpgsql volatile security definer set search_path = ''
  as $$
  declare
    india_day date := (now() at time zone 'Asia/Kolkata')::date;
    claim     text := 'ok';
  begin
    insert into private.report_calls_per_room as r (room_id, day, calls)
      select p_room, india_day, 1 where p_room_limit > 0
      on conflict (room_id) do update
        set day = india_day, calls = case when r.day = india_day then r.calls + 1 else 1 end
        where r.day <> india_day or r.calls < p_room_limit;
    if not found then
      return 'room_limit';
    end if;

    if p_teacher_limit is not null then
      insert into private.report_calls_per_teacher as t (teacher_id, day, calls)
        select r.teacher_id, india_day, 1 from public.rooms r where r.id = p_room and p_teacher_limit > 0
        on conflict (teacher_id) do update
          set day = india_day, calls = case when t.day = india_day then t.calls + 1 else 1 end
          where t.day <> india_day or t.calls < p_teacher_limit;
      if not found then
        claim := 'teacher_limit';
      end if;
    end if;

    if claim = 'ok' then
      claim := public.claim_ai_call(null, 0, p_daily_limit);
      if claim <> 'ok' and p_teacher_limit is not null then -- not used after all
        update private.report_calls_per_teacher t set calls = t.calls - 1 from public.rooms r where r.id = p_room and t.teacher_id = r.teacher_id;
      end if;
    end if;
    if claim <> 'ok' then
      update private.report_calls_per_room r set calls = r.calls - 1 where r.room_id = p_room; -- not used after all
    end if;
    return claim;
  end
  $$;
-- Only the server's admin role, as before.
revoke execute on function public.claim_class_report(uuid, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_class_report(uuid, integer, integer, integer) to service_role;
