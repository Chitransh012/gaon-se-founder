import { describe, expect, it } from "vitest";
import { newRoomCode } from "./backend/rooms";
import { cleanRoomName, ROOM_NAME_MAX } from "./room-name";
import { cleanRoomCode } from "./students/rules";

describe("room code", () => {
  const codes = Array.from({ length: 2000 }, newRoomCode);

  it("looks like GSF-482 and has no confusing characters (0/O, 1/I/L)", () => {
    for (const code of codes) expect(code).toMatch(/^[BCDFGHJKMNPQRSTVWXYZ]{3}-[2-9]{3}$/);
  });
  it("is accepted by the student join form", () => {
    for (const code of codes) expect(cleanRoomCode(code.replace("-", "").toLowerCase())).toBe(code);
  });
});

describe("room name", () => {
  it("is tidied", () => {
    expect(cleanRoomName("  Class 6-B,\n Govt School   Tonk ")).toBe("Class 6-B, Govt School Tonk");
    expect(cleanRoomName("कक्षा 6-B, सरकारी स्कूल टोंक")).toBe("कक्षा 6-B, सरकारी स्कूल टोंक");
  });
  it.each(["", "   ", "a".repeat(ROOM_NAME_MAX + 1), null, 6])("%s is refused", (name) => {
    expect(cleanRoomName(name)).toBeNull();
  });
});
