-- Teacher profiles: one row per signed-in teacher, readable and editable only by that teacher.

create table public.teacher_profiles (
  id           uuid primary key default gen_random_uuid(),
  -- The sign-in user. text, because auth.uid() returns text. Deleting the user deletes the profile.
  user_id      text not null unique default auth.uid() references auth."user"(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  school       text check (char_length(school) <= 120),
  created_at   timestamptz not null default now()
);
-- user_id is indexed by its unique constraint.

alter table public.teacher_profiles enable row level security;

create policy "teacher_profiles_select_own" on public.teacher_profiles for select
  to authenticated using (user_id = (select auth.uid()));
create policy "teacher_profiles_insert_own" on public.teacher_profiles for insert
  to authenticated with check (user_id = (select auth.uid()));
create policy "teacher_profiles_update_own" on public.teacher_profiles for update
  to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "teacher_profiles_delete_own" on public.teacher_profiles for delete
  to authenticated using (user_id = (select auth.uid()));

-- Column grants: a client can never set id, user_id (it defaults to the caller) or created_at.
grant select, delete on public.teacher_profiles to authenticated;
grant insert (display_name, school), update (display_name, school) on public.teacher_profiles to authenticated;
