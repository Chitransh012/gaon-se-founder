-- Choices: each story decision a student makes. first_pick is kept as it was first chosen;
-- later tries change only final_pick and tries.

create table public.choices (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students(id) on delete cascade,
  chapter     smallint not null check (chapter between 1 and 5),
  choice_no   smallint not null check (choice_no >= 1),
  first_pick  text not null check (char_length(first_pick) <= 40),
  final_pick  text check (char_length(final_pick) <= 40),
  tries       smallint not null default 1 check (tries >= 1),
  created_at  timestamptz not null default now(),
  constraint choices_student_chapter_choice_key unique (student_id, chapter, choice_no)
);
-- student_id is indexed by choices_student_chapter_choice_key.

alter table public.choices enable row level security;

create policy "choices_select" on public.choices for select
  to authenticated using (
    student_id = (select private.my_student_id())
    or student_id in (select private.teacher_student_ids())
  );
create policy "choices_select_demo" on public.choices for select
  to anon using (student_id in (select private.demo_student_ids()));
create policy "choices_insert_own" on public.choices for insert
  to authenticated with check (student_id = (select private.my_student_id()));
create policy "choices_update_own" on public.choices for update
  to authenticated using (student_id = (select private.my_student_id()))
  with check (student_id = (select private.my_student_id()));

grant select on public.choices to anon, authenticated;
grant insert (student_id, chapter, choice_no, first_pick, final_pick, tries),
      update (final_pick, tries)
  on public.choices to authenticated;
