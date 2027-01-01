// The demo teacher, shared by everybody who tries the demo. Nobody can get mail at this address (".invalid" never
// exists), so nobody can reset the password by email. The password is public on purpose: it is shown on
// /demo. It is kept in DEMO_TEACHER_PASSWORD, not in the code, so it can be changed without a commit.
export const DEMO_EMAIL = "demo.teacher@gaonsefounder.invalid";
export const isDemoEmail = (email: string | null | undefined) => email?.trim().toLowerCase() === DEMO_EMAIL;
