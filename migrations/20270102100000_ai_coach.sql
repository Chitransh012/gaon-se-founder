-- The AI coach: one reply per answer, and counters that keep the app inside Google's free quota.

-- Two requests for the same answer at the same moment must not store two replies.
-- The constraint's own index replaces the older one.
alter table public.coach_replies add constraint coach_replies_answer_id_key unique (answer_id);
drop index public.coach_replies_answer_id_idx;

-- Counters. In "private": the Data API doesn't serve them, so no app user can read or change them.
-- All AI calls of the whole app, per day in Pacific time (Google resets its quota at midnight there).
create table private.ai_calls_per_day (
  day   date primary key,
  calls integer not null check (calls >= 0)
);
-- One row per student: their calls on the last day they used the coach (a day in India).
create table private.ai_calls_per_student (
  student_id uuid primary key references public.students(id) on delete cascade,
  day        date not null,
  calls      integer not null check (calls >= 0)
);
alter table private.ai_calls_per_day enable row level security;
alter table private.ai_calls_per_student enable row level security;

-- Called by the server just BEFORE each AI call. 'ok': counted, go ahead. Otherwise nothing is
-- counted and the AI must not be called. Checking and counting are one step, so many students
-- answering at the same moment can't get past a limit. p_student is null for calls that are not
-- a student's. The limits come from the server code (lib/coach/records.ts).
create function public.claim_ai_call(p_student uuid, p_student_limit integer, p_daily_limit integer) returns text
  language plpgsql volatile security definer set search_path = ''
  as $$
  declare
    google_day date := (now() at time zone 'America/Los_Angeles')::date;
    india_day  date := (now() at time zone 'Asia/Kolkata')::date;
  begin
    insert into private.ai_calls_per_day as d (day, calls)
      select google_day, 1 where p_daily_limit > 0
      on conflict (day) do update set calls = d.calls + 1 where d.calls < p_daily_limit;
    if not found then
      return 'daily_limit';
    end if;

    if p_student is not null then
      insert into private.ai_calls_per_student as s (student_id, day, calls)
        select p_student, india_day, 1 where p_student_limit > 0
        on conflict (student_id) do update
          set day = india_day, calls = case when s.day = india_day then s.calls + 1 else 1 end
          where s.day <> india_day or s.calls < p_student_limit;
      if not found then
        update private.ai_calls_per_day d set calls = d.calls - 1 where d.day = google_day; -- not used after all
        return 'student_limit';
      end if;
    end if;
    return 'ok';
  end
  $$;
-- Only the server's admin role: a student who could call this could use up everyone's quota.
revoke execute on function public.claim_ai_call(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_ai_call(uuid, integer, integer) to service_role;
