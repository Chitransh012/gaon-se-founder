// GET /api/health: is the site up, and does its database answer? One tiny query, as a signed-out visitor.
// A GitHub Actions workflow (.github/workflows/health.yml) calls it every 2 days. That also keeps the
// backend in use: on the free plan, a backend nobody uses for 7 days is paused until somebody resumes it.
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { backendConfig } from "@/lib/backend/server";

// Never answer from a cache: an old answer would hide a paused database, and wouldn't count as using it.
export const dynamic = "force-dynamic";

const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function GET() {
  try {
    const { url, key } = backendConfig();
    const { data, error } = await createClient(url, key).rpc("server_time");
    if (error || !data) throw new Error(error ? `${error.code ?? ""} ${error.message}` : "no time came back");
    return answer(200, { ok: true, databaseTime: data });
  } catch (e) {
    // The reason goes to the log only, never to the visitor.
    console.error("health check failed", e instanceof Error ? e.message : e);
    return answer(503, { ok: false });
  }
}
