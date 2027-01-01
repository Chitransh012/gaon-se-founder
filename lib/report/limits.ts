// For the server and the page.
import { isDemoEmail } from "@/lib/demo/account";

/** Fewer students than this with a finished chapter: nothing to report yet. */
export const MIN_FINISHED = 2;

/** New reports a day for everybody who shares the demo teacher's account, all its rooms together. */
export const DEMO_DAILY_REPORTS = 3;
/** Null: only the limit for each room counts. */
export const reportsPerTeacher = (email: string | null | undefined) => (isDemoEmail(email) ? DEMO_DAILY_REPORTS : null);
