import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { hashPin, pinMatches } from "./pin";
import { cleanNickname, cleanRoomCode, isPin, NICKNAME_MAX, nicknameIdeas } from "./rules";

describe("room code", () => {
  it.each(["GSF482", "gsf-482", " gsf 482 "])("%s is read as GSF-482", (code) => {
    expect(cleanRoomCode(code)).toBe("GSF-482");
  });
  it.each(["", "GSF48", "GSF4821", "जीएस482", null, 482])("%s is refused", (code) => {
    expect(cleanRoomCode(code)).toBeNull();
  });
});

describe("nickname", () => {
  it("tidies spaces and accepts Hindi and English", () => {
    expect(cleanNickname("  Arjun   K ")).toBe("Arjun K");
    expect(cleanNickname("अर्जुन")).toBe("अर्जुन");
  });
  it.each(["", "   ", "<b>", "...", "a".repeat(NICKNAME_MAX + 1), undefined])("%s is refused", (name) => {
    expect(cleanNickname(name)).toBeNull();
  });
  it("suggests one more letter, in the same script, and never too long", () => {
    expect(nicknameIdeas("Arjun")[0]).toBe("Arjun A");
    expect(nicknameIdeas("अर्जुन")[0]).toBe("अर्जुन क");
    expect(cleanNickname(nicknameIdeas("a".repeat(NICKNAME_MAX))[0])).not.toBeNull();
  });
});

describe("picture PIN", () => {
  it("is 4 pictures out of 9", () => {
    expect(isPin("1199")).toBe(true);
    for (const bad of ["119", "11999", "1190", "abcd", 1199]) expect(isPin(bad)).toBe(false);
  });
  it("is stored only as a salted hash, and only the right PIN matches", async () => {
    const [a, b] = await Promise.all([hashPin("1234"), hashPin("1234")]);
    expect(a).not.toBe(b);
    expect(a).not.toContain("1234$");
    expect(await pinMatches("1234", a)).toBe(true);
    expect(await pinMatches("4321", a)).toBe(false);
    expect(await pinMatches("1234", null)).toBe(false);
  });
});

describe("service_role (the server's admin power)", () => {
  const files = ["app", "components", "lib", "i18n"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f) && !/\.(test|preview)\.ts$/.test(f))
      .map((f) => join(dir, f).replaceAll("\\", "/")),
  );
  const using = (pattern: RegExp) => files.filter((f) => pattern.test(readFileSync(f, "utf8")));

  it("is created in one file only", () => {
    expect(using(/awsCredentialsProvider|createServerAdmin\(/)).toEqual(["lib/backend/service-role.ts"]);
  });
  it("is used only by the student actions and the coach's records", () => {
    expect(using(/from ["'].*service-role["']/).sort()).toEqual(["lib/coach/records.ts", "lib/student-actions.ts"]);
  });
  it("in the coach's records it does six jobs: AI counters, coach replies, quiz results, quiz marks, founder plans, class reports", () => {
    const code = readFileSync("lib/coach/records.ts", "utf8");
    const calls = [...code.matchAll(/serviceRole\(\)\s*\.(\w+)\s*\.(\w+)\(\s*"(\w+)"(?:\s*\)\s*\.(\w+)\()?/g)].map((m) => m.slice(1).filter(Boolean).join(" "));
    expect(calls).toEqual(["db rpc claim_ai_call", "db rpc claim_class_report", "db from coach_replies insert", "db from quiz_results insert", "db from quiz_results update", "db from class_reports insert", "db from founder_plans insert"]);
    expect(code.match(/serviceRole\(\)/g)).toHaveLength(calls.length); // no other use that the line above missed
  });
  it("quiz results are written in that file only, for the quiz route and the teacher's mark only", () => {
    expect(using(/from\("quiz_results"\)\s*\.(insert|update|upsert|delete)/)).toEqual(["lib/coach/records.ts"]);
    expect(using(/saveQuizResult\(/).sort()).toEqual(["app/api/quiz/route.ts", "lib/coach/records.ts"]);
    expect(using(/saveQuizMark\(/).sort()).toEqual(["lib/coach/records.ts", "lib/quiz/review.ts"]);
  });
  it("class reports are written in that file only, for the report route only", () => {
    expect(using(/from\("class_reports"\)\s*\.(insert|update|upsert|delete)/)).toEqual(["lib/coach/records.ts"]);
    expect(using(/saveClassReport\(/).sort()).toEqual(["app/api/class-report/route.ts", "lib/coach/records.ts"]);
  });
  it("founder plans are written in that file only, for the plan route only", () => {
    expect(using(/from\("founder_plans"\)\s*\.(insert|update|upsert|delete)/)).toEqual(["lib/coach/records.ts"]);
    expect(using(/saveFounderPlan\(/).sort()).toEqual(["app/api/plan/route.ts", "lib/coach/records.ts"]);
  });
});
