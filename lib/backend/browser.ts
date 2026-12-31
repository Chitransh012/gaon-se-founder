// The backend client for browser code (sign-up, sign-in, codes, sign-out).
// Call it only from event handlers or effects in "use client" components, never while rendering.
import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient> | undefined;

export function browserBackend() {
  if (!client) {
    client = createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!, {
      // The backend is on another host, so the SDK keeps the session itself ("token mode").
      // "cookie" keeps it in a cookie on this site, so our server can read who is signed in
      // and make database calls as that teacher (lib/backend/server.ts).
      auth: { sessionStore: "cookie" },
    });
  }
  return client;
}
