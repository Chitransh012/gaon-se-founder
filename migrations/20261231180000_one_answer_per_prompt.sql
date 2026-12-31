-- One answer per student for each prompt in each chapter. A phone with a bad connection may send
-- the same answer twice; this makes sure it is stored once.
alter table public.prompt_answers
  add constraint prompt_answers_student_chapter_type_key unique (student_id, chapter, prompt_type);

-- The constraint's own index starts with student_id, so the older index is no longer needed.
drop index public.prompt_answers_student_id_idx;
