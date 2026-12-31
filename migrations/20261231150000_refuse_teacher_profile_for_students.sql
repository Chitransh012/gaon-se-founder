-- A student account can never become a teacher.
--
-- The policy from 20261231140000 already refuses unverified accounts, and student accounts are
-- always created unverified. This is a second lock on the same door: a trigger, so it holds for
-- every way of writing the table (even service_role, which skips row-level security), and it
-- reads the real email from the sign-in table, not the one in the caller's token.

create function private.refuse_student_teacher_profile() returns trigger
  language plpgsql security definer set search_path = ''
  as $$
begin
  if exists (select 1 from public.students s where s.user_id = new.user_id)
     or exists (
       select 1 from auth."user" u
       where u.id = new.user_id
         and lower(u.email) like '%@students.gaonsefounder.invalid'
     )
  then
    raise exception 'A student account cannot have a teacher profile' using errcode = '42501';
  end if;
  return new;
end
$$;
revoke execute on function private.refuse_student_teacher_profile() from public;

create trigger teacher_profiles_refuse_students
  before insert or update of user_id on public.teacher_profiles
  for each row execute function private.refuse_student_teacher_profile();
