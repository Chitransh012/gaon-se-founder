-- Prompt answers: what a student picked or wrote for an open question.

create table public.prompt_answers (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.students(id) on delete cascade,
  chapter       smallint not null check (chapter between 1 and 5),
  prompt_type   text not null check (char_length(prompt_type) between 1 and 40),
  picked_option text check (char_length(picked_option) <= 40),
  text          text check (char_length(text) <= 2000),   -- same limit as the AI safety layer
  language      text not null check (language in ('hi', 'en')),
  created_at    timestamptz not null default now()
);

create index prompt_answers_student_id_idx on public.prompt_answers (student_id);

alter table public.prompt_answers enable row level security;

create policy "prompt_answers_select" on public.prompt_answers for select
  to authenticated using (
    student_id = (select private.my_student_id())
    or student_id in (select private.teacher_student_ids())
  );
create policy "prompt_answers_select_demo" on public.prompt_answers for select
  to anon using (student_id in (select private.demo_student_ids()));
create policy "prompt_answers_insert_own" on public.prompt_answers for insert
  to authenticated with check (student_id = (select private.my_student_id()));
create policy "prompt_answers_update_own" on public.prompt_answers for update
  to authenticated using (student_id = (select private.my_student_id()))
  with check (student_id = (select private.my_student_id()));

grant select on public.prompt_answers to anon, authenticated;
grant insert (student_id, chapter, prompt_type, picked_option, text, language),
      update (picked_option, text, language)
  on public.prompt_answers to authenticated;
