// POST /api/class-report: whose limit a report counts for. The demo teacher's email comes from their session.
import { expect, it, vi } from "vitest";

const { generateText, getSession } = vi.hoisted(() => ({ generateText: vi.fn(), getSession: vi.fn() }));
vi.mock("@/lib/ai", async (real) => ({ ...(await real<typeof import("@/lib/ai")>()), generateText }));
vi.mock("@/lib/backend/server", () => ({ getSession, dbAs: vi.fn() }));
vi.mock("@/lib/backend/teacher", () => ({ readOwnProfile: async () => ({ id: "p" }) }));
vi.mock("@/lib/coach/records", () => ({ saveClassReport: vi.fn() }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en", getTranslations: async () => (key: string) => key }));
vi.mock("./class-data", async (real) => ({ ...(await real<typeof import("./class-data")>()), loadClass: async () => ["a", "b"].map((id) => ({ id, nickname: id, last_active_at: new Date().toISOString(), progress: [{ chapter: 1, completed_at: "x" }], choices: [], prompt_answers: [], quiz_results: [], founder_plans: [] })) }));
import { AiLimitError } from "@/lib/ai";
import { POST } from "@/app/api/class-report/route";

it.each([["demo.teacher@gaonsefounder.invalid", 3], ["sunita@example.com", null]])("%s: %s a day", async (email, teacherLimit) => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  getSession.mockResolvedValue({ access_token: "t", user: { id: "u", email, emailVerified: true } });
  generateText.mockRejectedValue(new AiLimitError("teacher_limit"));
  const answer = await POST(new Request("http://x/api/class-report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ roomId: "room-1" }) }));
  expect([answer.status, await answer.json()]).toEqual([429, { reason: "demoLimit" }]);
  expect(generateText.mock.lastCall![1].countFor).toEqual({ room: "room-1", teacherLimit });
});
