-- Class reports: the AI summary of a room. Written only by server code (service_role);
-- read by the room's teacher, and (signed out) for demo rooms.

create table public.class_reports (
  id           uuid primary key default gen_random_uuid(),
  room_id      uuid not null references public.rooms(id) on delete cascade,
  report       jsonb not null check (jsonb_typeof(report) = 'object'),
  generated_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index class_reports_room_id_idx on public.class_reports (room_id, generated_at desc);

alter table public.class_reports enable row level security;

create policy "class_reports_select_teacher" on public.class_reports for select
  to authenticated using (room_id in (select private.teacher_room_ids()));
create policy "class_reports_select_demo" on public.class_reports for select
  to anon using (room_id in (select private.demo_room_ids()));

grant select on public.class_reports to anon, authenticated;
