// Room name and class size rules, shared by the form and the server.

/** Same limit as the database (rooms.name). */
export const ROOM_NAME_MAX = 80;

/** Trim and join repeated spaces and line breaks; null if empty or too long. */
export function cleanRoomName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const name = input.normalize("NFC").replace(/\s+/g, " ").trim();
  return name && [...name].length <= ROOM_NAME_MAX ? name : null;
}

/** Same limit as the database (rooms.class_size). */
export const CLASS_SIZE_MAX = 500;

/** "32" or "३२" -> 32; empty -> null (not set); anything else, or not 1 to 500 -> undefined. */
export function cleanClassSize(input: unknown): number | null | undefined {
  if (typeof input !== "string") return undefined;
  const text = input.trim().replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  if (!text) return null;
  const size = /^\d{1,4}$/.test(text) ? Number(text) : 0;
  return size >= 1 && size <= CLASS_SIZE_MAX ? size : undefined;
}
