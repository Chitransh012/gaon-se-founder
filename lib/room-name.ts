// Room name rules, shared by the form and the server.

/** Same limit as the database (rooms.name). */
export const ROOM_NAME_MAX = 80;

/** Trim and join repeated spaces and line breaks; null if empty or too long. */
export function cleanRoomName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const name = input.normalize("NFC").replace(/\s+/g, " ").trim();
  return name && [...name].length <= ROOM_NAME_MAX ? name : null;
}
