-- Quiz results: the before-quiz and after-quiz, once each per student.
-- Insert only, so a student can't go back and change their "before" score.

create table public.quiz_results (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  phase      text not null check (phase in ('before', 'after')),
  answers    jsonb not null check (jsonb_typeof(answers) = 'array'),
  score      smallint not null check (score >= 0),
  created_at timestamptz not null default now(),
  constraint quiz_results_student_phase_key unique (student_id, phase)
);
-- student_id is indexed by quiz_results_student_phase_key.

alter table public.quiz_results enable row level security;

create policy "quiz_results_select" on public.quiz_results for select
  to authenticated using (
    student_id = (select private.my_student_id())
    or student_id in (select private.teacher_student_ids())
  );
create policy "quiz_results_select_demo" on public.quiz_results for select
  to anon using (student_id in (select private.demo_student_ids()));
create policy "quiz_results_insert_own" on public.quiz_results for insert
  to authenticated with check (student_id = (select private.my_student_id()));

grant select on public.quiz_results to anon, authenticated;
grant insert (student_id, phase, answers, score) on public.quiz_results to authenticated;
