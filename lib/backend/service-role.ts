// The server's admin clients (service_role): they SKIP row-level security.
// Only two files may import this one (lib/students/rules.test.ts checks):
// - lib/student-actions.ts, for student join and sign-in, the teacher's PIN reset, and deleting
//   the accounts of students she removes;
// - lib/coach/records.ts, for storing a coach reply, a quiz score, a teacher's mark on a quiz answer,
//   a founder plan or a class report, and for counting AI calls.
// Everything else runs as the signed-in user (lib/backend/server.ts).
import "server-only";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromIni, fromNodeProviderChain } from "@aws-sdk/credential-providers";
import type { ServiceRole } from "@/lib/students/accounts";

let clients: ServiceRole | undefined;

export function serviceRole(): ServiceRole {
  if (!clients) {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY are not set.");
    // On AWS the app signs with its own role; there is no key to store. On this laptop
    // (npm run dev) it signs with the "gsf" profile, never the default one.
    const dev = process.env.NODE_ENV === "development";
    if (dev) process.env.AWS_REGION ??= "ap-south-1";
    const awsCredentialsProvider = dev ? fromIni({ profile: "gsf" }) : fromNodeProviderChain();
    clients = {
      admin: createServerAdmin({ baseUrl: `${url}/auth`, awsCredentialsProvider }),
      db: createClient(url, { awsCredentialsProvider }),
      url,
      key,
    };
  }
  return clients;
}
