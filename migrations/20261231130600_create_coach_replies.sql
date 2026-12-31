-- Coach replies: the AI coach's answer to one prompt answer, and which safety check fired.
-- Written only by server code (service_role) after the safety layer runs, so a student can't
-- fake a reply or hide a block. Readable by whoever can read the answer it belongs to.

create table public.coach_replies (
  id          uuid primary key default gen_random_uuid(),
  answer_id   uuid not null references public.prompt_answers(id) on delete cascade,
  reply_text  text not null check (char_length(reply_text) <= 4000),
  was_blocked boolean not null default false,
  -- Every check that fired (lib/safety.ts can fire more than one); empty when none did.
  check_fired text[] not null default '{}'
    check (check_fired <@ array['masked', 'blocked_input', 'blocked_by_model', 'blocked_output']),
  created_at  timestamptz not null default now()
);

create index coach_replies_answer_id_idx on public.coach_replies (answer_id);

alter table public.coach_replies enable row level security;

-- The subquery reads prompt_answers as the caller, so its policies decide:
-- own answers, a teacher's students' answers, or (signed out) demo answers.
-- One-way: coach_replies -> prompt_answers, never back.
create policy "coach_replies_select" on public.coach_replies for select
  to anon, authenticated using (
    exists (select 1 from public.prompt_answers a where a.id = coach_replies.answer_id)
  );

grant select on public.coach_replies to anon, authenticated;
