-- How many students are in the class, if the teacher wants to say so. The dashboard then shows
-- "6 / 32" joined instead of just "6". Optional, and only for showing: it limits nothing.
-- The existing policies already let a teacher change only her own rooms.

alter table public.rooms add column class_size smallint check (class_size between 1 and 500);

grant update (class_size) on public.rooms to authenticated;
