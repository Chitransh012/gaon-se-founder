-- Founder plans: one plan per student (problem, customer, next step) plus their missions.

create table public.founder_plans (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null unique references public.students(id) on delete cascade,
  plan         jsonb not null default '{}' check (jsonb_typeof(plan) = 'object'),
  missions     jsonb not null default '[]' check (jsonb_typeof(missions) = 'array'),
  completed_at timestamptz,
  created_at   timestamptz not null default now()
);
-- student_id is indexed by its unique constraint.

alter table public.founder_plans enable row level security;

create policy "founder_plans_select" on public.founder_plans for select
  to authenticated using (
    student_id = (select private.my_student_id())
    or student_id in (select private.teacher_student_ids())
  );
create policy "founder_plans_select_demo" on public.founder_plans for select
  to anon using (student_id in (select private.demo_student_ids()));
create policy "founder_plans_insert_own" on public.founder_plans for insert
  to authenticated with check (student_id = (select private.my_student_id()));
create policy "founder_plans_update_own" on public.founder_plans for update
  to authenticated using (student_id = (select private.my_student_id()))
  with check (student_id = (select private.my_student_id()));

grant select on public.founder_plans to anon, authenticated;
grant insert (student_id, plan, missions, completed_at), update (plan, missions, completed_at)
  on public.founder_plans to authenticated;
