// Server-side access to the backend AS THE SIGNED-IN USER. Every database call here
// carries the user's own JWT, so row-level security decides what they can see and change.
// (The one exception, for the hidden student accounts only, is lib/backend/service-role.ts.)
import "server-only";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { cookies } from "next/headers";
import { cache } from "react";

export function backendConfig() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY are not set.");
  return { url, key };
}

/**
 * The signed-in user's session for this request, or null. Reads the session cookie the
 * browser client keeps (sessionStore: "cookie"), and asks the backend for a fresh 15-minute
 * JWT, so its claims (email_verified) are current. Cached for the length of one request.
 */
export const getSession = cache(async () => {
  const { url, key } = backendConfig();
  const auth = createServerAuth({ baseUrl: `${url}/auth`, publishableKey: key, cookies: await cookies() });
  const { data } = await auth.getSession();
  return data.session ?? null;
});

/** A Data API client that sends this user's JWT: queries run as them, under RLS. */
export function dbAs(accessToken: string) {
  const { url, key } = backendConfig();
  return createClient(url, key, { webTokenProvider: () => accessToken });
}
