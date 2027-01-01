import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import hi from "@/messages/hi.json";
import { clientMessages } from "./client-messages";

const clientFiles = ["app", "components", "lib"]
  .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map((name) => `${dir}/${name.replaceAll("\\", "/")}`))
  .filter((file) => file.endsWith(".tsx") && !file.startsWith("app/dev/") && readFileSync(file, "utf8").trimStart().startsWith('"use client"'));
const groups = (file: string) => [...readFileSync(file, "utf8").matchAll(/useTranslations\("([a-zA-Z]+)/g)].map((m) => m[1]);

test("every text a client component asks for is sent to the phone", () => {
  expect(clientFiles.length).toBeGreaterThan(20);
  const sent = new Set(Object.keys(clientMessages(hi)));
  const missing = clientFiles.flatMap((file) => groups(file).filter((g) => !sent.has(g)).map((g) => `${file}: ${g}`));
  // Only on pages with a room dashboard; they send `room` themselves.
  const dashboard = missing.filter((m) => /^components\/(teacher\/|ui\/student-table).*: room$/.test(m));
  expect(missing).toEqual(dashboard);
});

test("stories stay on the server, and the dashboard's texts go only where they are asked for", () => {
  expect(Object.keys(clientMessages(hi))).not.toEqual(expect.arrayContaining(["story"]));
  expect(clientMessages(hi).endingVoice).toBeUndefined();
  expect(clientMessages(hi).room).toBeUndefined();
  expect(clientMessages(hi, { room: true }).room).toBe(hi.room);
});
