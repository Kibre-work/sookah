"use server";

import { z } from "zod";
import { db } from "@/shared/lib/db";
import { getCurrentUser } from "@/features/auth/session";

const idSchema = z.string().min(1).max(50);

// Save the product if it is not saved, remove it if it is.
// The user always comes from the session cookie, never from the browser.
export async function toggleFavorite(productId) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: "login" };

  const parsed = idSchema.safeParse(productId);
  if (!parsed.success) return { ok: false };
  const id = parsed.data;

  const product = await db.product.findFirst({
    where: { id, isActive: true },
    select: { id: true },
  });
  if (!product) return { ok: false };

  const key = { userId_productId: { userId: user.id, productId: id } };
  const existing = await db.favorite.findUnique({ where: key });

  if (existing) {
    await db.favorite.delete({ where: key });
    return { ok: true, saved: false };
  }

  try {
    await db.favorite.create({ data: { userId: user.id, productId: id } });
  } catch (e) {
    // P2002 = already saved (double click). Anything else is a real error.
    if (e.code !== "P2002") return { ok: false };
  }
  return { ok: true, saved: true };
}