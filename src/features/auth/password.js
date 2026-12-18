import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

// Settings recommended for scrypt: slow enough to stop guessing attacks.
const PARAMS = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const KEY_LENGTH = 64;

// Turns a password into a scrambled string we can store.
// The same password gives a different result each time (random salt).
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_LENGTH, PARAMS);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

// Checks a typed password against the stored string.
export async function verifyPassword(password, stored) {
  const [saltHex, keyHex] = String(stored).split(":");
  if (!saltHex || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const key = await scrypt(
    password,
    Buffer.from(saltHex, "hex"),
    KEY_LENGTH,
    PARAMS
  );

  return key.length === expected.length && timingSafeEqual(key, expected);
}