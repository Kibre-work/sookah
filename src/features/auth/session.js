import "server-only";
import { cache } from "react";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { db } from "@/shared/lib/db";

const COOKIE_NAME = "sookah_session";
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Admin sessions are short, customer sessions are longer.
const LIFETIME = { ADMIN: 4 * HOUR, CUSTOMER: 7 * DAY };

// We store only a hash of the cookie value, never the value itself.
function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

// Called after a correct log-in or a successful sign-up.
export async function createSession(user) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + LIFETIME[user.role]);

  await db.session.create({
    data: { tokenHash: hashToken(token), userId: user.id, expiresAt },
  });

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

// Returns the logged-in user, or null.
// cache(): within one page load, many callers share ONE database lookup.
export const getCurrentUser = cache(async () => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session) return null;

  await io(); // the current time is read at request time, per visitor
  if (session.expiresAt < new Date()) return null;

  const { id, name, email, role } = session.user;
  return { id, name, email, role };
});

// Log out: delete the row and the cookie.
export async function destroySession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;

  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(COOKIE_NAME);
}