"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { getCurrentUser } from "@/features/auth/session";

const OPEN = ["NEW", "IN_PROGRESS", "CONFIRMED"];

// ---------- create a request ----------

const requestSchema = z.object({
  packageId: z.string().min(1).max(50),
  kind: z.enum(["INQUIRY", "ORDER"]),
  lang: z.string().max(5),
});

export async function createRequest(formData) {
  const parsed = requestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const { packageId, kind } = parsed.data;
  const lang = parsed.data.lang === "ar" ? "ar" : "en";

  // The customer always comes from the session, never from the form.
  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login`);

  const pkg = await db.package.findFirst({
    where: { id: packageId, isActive: true },
    select: { id: true },
  });
  if (!pkg) return;

  // Reuse an open request instead of creating a duplicate.
  let request = await db.packageRequest.findFirst({
    where: { userId: user.id, packageId, kind, status: { in: OPEN } },
    select: { id: true },
  });

  if (!request) {
    request = await db.packageRequest.create({
      data: { userId: user.id, packageId, kind },
      select: { id: true },
    });
  }

  redirect(`/${lang}/account/requests/${request.id}`);
}

// ---------- send a message ----------

const messageSchema = z.object({
  requestId: z.string().min(1).max(50),
  body: z.string().trim().min(1).max(2000),
});

// A customer sends a message in one of THEIR OWN open requests.
export async function sendMessage(formData) {
  const user = await getCurrentUser();
  if (!user) return { ok: false };

  const parsed = messageSchema.safeParse({
    requestId: formData.get("requestId"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false };

  const request = await db.packageRequest.findFirst({
    where: { id: parsed.data.requestId, userId: user.id, status: { in: OPEN } },
    select: { id: true },
  });
  if (!request) return { ok: false };

  await db.message.create({
    data: { requestId: request.id, senderId: user.id, body: parsed.data.body },
  });
  await db.packageRequest.update({
    where: { id: request.id },
    data: { updatedAt: new Date() },
  });

  revalidatePath("/[lang]/account/requests/[id]", "page");
  return { ok: true };
}

// ---------- mark as read ----------

const idSchema = z.string().min(1).max(50);

// The customer opened a chat: mark the shop's replies as read.
export async function markRequestRead(requestId) {
  const user = await getCurrentUser();
  if (!user) return;

  const parsed = idSchema.safeParse(requestId);
  if (!parsed.success) return;

  const { count } = await db.message.updateMany({
    where: {
      requestId: parsed.data,
      readAt: null,
      sender: { role: "ADMIN" },
      request: { userId: user.id }, // only the customer's own request
    },
    data: { readAt: new Date() },
  });

  if (count > 0) revalidatePath("/[lang]", "layout"); // refresh the header badge
}

// ---------- cancel and hide ----------

const ownRequestSchema = z.object({
  requestId: z.string().min(1).max(50),
  lang: z.string().max(5),
});

// The customer cancels one of THEIR OWN open requests.
export async function cancelRequest(formData) {
  const user = await getCurrentUser();
  if (!user) return;

  const parsed = ownRequestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const { count } = await db.packageRequest.updateMany({
    where: { id: parsed.data.requestId, userId: user.id, status: { in: OPEN } },
    data: { status: "CANCELLED" },
  });

  if (count > 0) {
    revalidatePath("/[lang]", "layout");
    revalidatePath("/admin", "layout");
  }
}

// The customer removes a CLOSED request from their own list.
// The owner still sees it in the admin.
export async function hideRequest(formData) {
  const user = await getCurrentUser();
  if (!user) return;

  const parsed = ownRequestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const lang = parsed.data.lang === "ar" ? "ar" : "en";

  await db.packageRequest.updateMany({
    where: {
      id: parsed.data.requestId,
      userId: user.id,
      status: { in: ["COMPLETED", "CANCELLED"] },
    },
    data: { hiddenByCustomer: true },
  });

  revalidatePath("/[lang]", "layout");
  redirect(`/${lang}/account/requests`);
}