// Hashing for the 4-picture PIN. Only the hash is stored, never the PIN.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derive = (pin: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(pin, salt, 32, (err, key) => (err ? reject(err) : resolve(key))),
  );

/** "scrypt$<salt>$<hash>", with a new random salt each time. */
export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${(await derive(pin, salt)).toString("hex")}`;
}

/**
 * True if the PIN matches. With no hash (no such student) it does the same slow work and says
 * no, so the time taken doesn't reveal whether the nickname exists.
 */
export async function pinMatches(pin: string, stored: string | null): Promise<boolean> {
  const [, salt, hash] = (stored ?? "").split("$");
  const key = await derive(pin, salt || "no-such-student");
  const expected = Buffer.from(hash ?? "", "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}
