// generateText without Google: when it tries again, and what it counts.
import { ApiError } from "@google/genai";
import { beforeEach, expect, it, vi } from "vitest";

const { google, claimAiCall, claimReportCall } = vi.hoisted(() => ({ google: vi.fn(), claimAiCall: vi.fn(), claimReportCall: vi.fn() }));
vi.mock("@/lib/coach/records", () => ({ claimAiCall, claimReportCall }));
vi.mock("@google/genai", async (real) => ({ ...(await real<typeof import("@google/genai")>()), GoogleGenAI: class { models = { generateContent: google }; } }));
import { generateText } from "./ai";
import { isDemoEmail } from "./demo/account";
import { reportsPerTeacher } from "./report/limits";

const fails = (status: number) => new ApiError({ status, message: "x" });
const GOOD = { text: "Nice idea!", candidates: [{ finishReason: "STOP" }] };
const coach = () => generateText("x", { countFor: "student-1", retryWhenBusy: true });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("GEMINI_API_KEY", "test");
  vi.spyOn(console, "info").mockImplementation(() => {});
  claimAiCall.mockResolvedValue("ok");
  claimReportCall.mockResolvedValue("ok");
});

it("busy, then fine: waits about a second, and counts the second call for the app", async () => {
  google.mockRejectedValueOnce(fails(503)).mockResolvedValueOnce(GOOD);
  const started = Date.now();
  expect((await coach()).text).toBe("Nice idea!");
  expect(Date.now() - started).toBeGreaterThan(900);
  expect(claimAiCall.mock.calls).toEqual([["student-1"], [null]]);
});
it("busy twice: gives up, no third call", async () => {
  google.mockRejectedValue(fails(503));
  await expect(coach()).rejects.toMatchObject({ status: 503 });
  expect(google).toHaveBeenCalledTimes(2);
  expect(claimAiCall).toHaveBeenCalledTimes(2);
});
it("the app's daily limit also stops the second try", async () => {
  google.mockRejectedValue(fails(503));
  claimAiCall.mockResolvedValueOnce("ok").mockResolvedValueOnce("daily_limit");
  await expect(coach()).rejects.toMatchObject({ limit: "daily_limit" });
  expect(google).toHaveBeenCalledTimes(1);
});
it.each([["429, Google's limit", fails(429)], ["400", fails(400)], ["no time left", new DOMException("x", "TimeoutError")]])("%s: no second try", async (_, error) => {
  google.mockRejectedValue(error);
  await expect(coach()).rejects.toBe(error);
  expect(google).toHaveBeenCalledTimes(1);
  expect(claimAiCall).toHaveBeenCalledTimes(1);
});
it("only who asks for it gets a second try: not the class report", async () => {
  google.mockRejectedValue(fails(503));
  await expect(generateText("x", { countFor: { room: "room-1", teacherLimit: 3 } })).rejects.toMatchObject({ status: 503 });
  expect(google).toHaveBeenCalledTimes(1);
  expect(claimReportCall.mock.calls).toEqual([["room-1", 3]]);
});
it("3 reports a day for the demo teacher; no limit per teacher for others", () => {
  expect(isDemoEmail("Demo.Teacher@gaonsefounder.invalid")).toBe(true);
  expect(reportsPerTeacher("demo.teacher@gaonsefounder.invalid")).toBe(3);
  expect([reportsPerTeacher("sunita@example.com"), reportsPerTeacher(undefined)]).toEqual([null, null]);
});
