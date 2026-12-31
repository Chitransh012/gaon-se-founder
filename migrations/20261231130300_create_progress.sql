-- Progress: one row per student per chapter.
-- Read: the student, their teacher, and (signed out) demo students. Write: the student only.

create table public.progress (
  id             uuid primary key default gen_random_uuid(),
  student_id     uuid not null references public.students(id) on delete cascade,
  chapter        smallint not null check (chapter between 1 and 5),
  last_scene     text check (char_length(last_scene) <= 80),
  completed_at   timestamptz,
  founder_points integer not null default 0 check (founder_points >= 0),
  created_at     timestamptz not null default now(),
  constraint progress_student_chapter_key unique (student_id, chapter)
);
-- student_id is indexed by progress_student_chapter_key.

alter table public.progress enable row level security;

create policy "progress_select" on public.progress for select
  to authenticated using (
    student_id = (select private.my_student_id())
    or student_id in (select private.teacher_student_ids())
  );
create policy "progress_select_demo" on public.progress for select
  to anon using (student_id in (select private.demo_student_ids()));
create policy "progress_insert_own" on public.progress for insert
  to authenticated with check (student_id = (select private.my_student_id()));
create policy "progress_update_own" on public.progress for update
  to authenticated using (student_id = (select private.my_student_id()))
  with check (student_id = (select private.my_student_id()));

grant select on public.progress to anon, authenticated;
grant insert (student_id, chapter, last_scene, completed_at, founder_points),
      update (last_scene, completed_at, founder_points)
  on public.progress to authenticated;
