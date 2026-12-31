-- Rooms (classes): a teacher creates, pauses, reopens and deletes her own rooms.
-- Signed-out visitors can read demo rooms only. Deleting a room deletes all its student data
-- (students and every table below them cascade from here).

create table public.rooms (
  id         uuid primary key default gen_random_uuid(),
  teacher_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 80),
  code       text not null unique check (code ~ '^[A-Z0-9]{3}-[A-Z0-9]{3}$'),   -- like GSF-482
  status     text not null default 'open' check (status in ('open', 'paused')),
  -- Only server code (service_role) can set this: no client grant covers the column,
  -- so a teacher can't make her real class public.
  is_demo    boolean not null default false,
  created_at timestamptz not null default now()
);

create index rooms_teacher_id_idx on public.rooms (teacher_id);
create index rooms_demo_idx on public.rooms (id) where is_demo;

alter table public.rooms enable row level security;

create policy "rooms_select_teacher" on public.rooms for select
  to authenticated using (teacher_id = (select auth.uid()));
create policy "rooms_select_demo" on public.rooms for select
  to anon using (is_demo);
-- Only someone with a teacher profile can create a room.
create policy "rooms_insert_teacher" on public.rooms for insert
  to authenticated with check (
    teacher_id = (select auth.uid())
    and exists (select 1 from public.teacher_profiles p where p.user_id = (select auth.uid()))
  );
-- Pause / reopen (status) and rename.
create policy "rooms_update_teacher" on public.rooms for update
  to authenticated using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy "rooms_delete_teacher" on public.rooms for delete
  to authenticated using (teacher_id = (select auth.uid()));

grant select on public.rooms to anon, authenticated;
grant insert (name, code, status), update (name, status), delete on public.rooms to authenticated;
