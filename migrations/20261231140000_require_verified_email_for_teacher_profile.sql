-- A teacher profile can be created only by a user whose email address is verified.
--
-- Email verification is NOT switched on for the whole backend (requireEmailVerification),
-- because that one setting would also block the hidden student accounts of Phase 4.2.
-- Instead the database checks the signed-in user's token: its email_verified claim is true
-- only after the teacher typed the 6-digit code from their email. Rooms already require a
-- teacher profile, so an unverified account can't create a profile, and so no rooms either,
-- even by calling the Data API directly. Student accounts created unverified can never become teachers.

drop policy "teacher_profiles_insert_own" on public.teacher_profiles;

create policy "teacher_profiles_insert_own_verified" on public.teacher_profiles for insert
  to authenticated with check (
    user_id = (select auth.uid())
    and coalesce(((select auth.jwt()) ->> 'email_verified')::boolean, false)
  );
