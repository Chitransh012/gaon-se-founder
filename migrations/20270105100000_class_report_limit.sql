-- The AI Class Report: a daily limit for each room, and no report left behind that names a removed student.
-- class_reports itself doesn't change: teachers can only read their rooms' reports, the server writes them.

-- One row per room: its reports on the last day it asked for one (a day in India). Nobody but the
-- function below can read or write it.
create table private.report_calls_per_room (
  room_id uuid primary key references public.rooms(id) on delete cascade,
  day     date not null,
  calls   integer not null check (calls >= 0)
);
alter table private.report_calls_per_room enable row level security;

-- Called by the server just BEFORE the AI call for a class report. 'ok': counted for the room and for
-- the whole app, go ahead. Checking and counting are one step, so pressing the button many times at
-- once can't get past a limit. The limits come from the server code (lib/coach/records.ts).
create function public.claim_class_report(p_room uuid, p_room_limit integer, p_daily_limit integer) returns text
  language plpgsql volatile security definer set search_path = ''
  as $$
  declare
    india_day date := (now() at time zone 'Asia/Kolkata')::date;
    app_claim text;
  begin
    insert into private.report_calls_per_room as r (room_id, day, calls)
      select p_room, india_day, 1 where p_room_limit > 0
      on conflict (room_id) do update
        set day = india_day, calls = case when r.day = india_day then r.calls + 1 else 1 end
        where r.day <> india_day or r.calls < p_room_limit;
    if not found then
      return 'room_limit';
    end if;

    app_claim := public.claim_ai_call(null, 0, p_daily_limit);
    if app_claim <> 'ok' then
      update private.report_calls_per_room r set calls = r.calls - 1 where r.room_id = p_room; -- not used after all
    end if;
    return app_claim;
  end
  $$;
-- Only the server's admin role, like claim_ai_call.
revoke execute on function public.claim_class_report(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_class_report(uuid, integer, integer) to service_role;

-- A saved report has nicknames in it, and report.students lists whose. When a student is removed, the
-- teacher is told that everything about them goes: so do the reports that name them.
create function private.delete_reports_naming_student() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
  begin
    delete from public.class_reports c where c.room_id = old.room_id and c.report -> 'students' ? old.id::text;
    return null;
  end
  $$;
revoke execute on function private.delete_reports_naming_student() from public;
create trigger students_delete_reports after delete on public.students
  for each row execute function private.delete_reports_naming_student();
