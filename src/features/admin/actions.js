"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";

const messageSchema = z.object({
  requestId: z.string().min(1).max(50),
  body: z.string().trim().min(1).max(2000),
});

const statusSchema = z.object({
  requestId: z.string().min(1).max(50),
  status: z.enum(["NEW", "IN_PROGRESS", "CONFIRMED", "COMPLETED", "CANCELLED"]),
});

const idSchema = z.string().min(1).max(50);

// Text of the automatic message the customer receives (English / Arabic).
const STATUS_NOTICE = {
  NEW: "Status changed to New · تم تغيير الحالة إلى جديد",
  IN_PROGRESS: "Status changed to In progress · تم تغيير الحالة إلى قيد التنفيذ",
  CONFIRMED: "Status changed to Confirmed · تم تغيير الحالة إلى مؤكد",
  COMPLETED: "Status changed to Completed · تم تغيير الحالة إلى مكتمل",
  CANCELLED: "Status changed to Cancelled · تم تغيير الحالة إلى ملغي",
};

function refresh() {
  revalidatePath("/admin", "layout");
  revalidatePath("/admin/requests/[id]", "page");
  revalidatePath("/admin/requests", "page");
  revalidatePath("/[lang]", "layout");
  revalidatePath("/[lang]/account/requests/[id]", "page");
}

// The owner replies. The sender is always the logged-in admin.
export async function adminSendMessage(formData) {
  const admin = await requireAdmin();

  const parsed = messageSchema.safeParse({
    requestId: formData.get("requestId"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false };

  const request = await db.packageRequest.findUnique({
    where: { id: parsed.data.requestId },
    select: { id: true, status: true },
  });
  if (!request) return { ok: false };

  await db.message.create({
    data: { requestId: request.id, senderId: admin.id, body: parsed.data.body },
  });

  // The first reply moves a NEW request to IN_PROGRESS.
  await db.packageRequest.update({
    where: { id: request.id },
    data: {
      updatedAt: new Date(),
      ...(request.status === "NEW" ? { status: "IN_PROGRESS" } : {}),
    },
  });

  refresh();
  return { ok: true };
}

// The owner changes the status. The customer gets an automatic message,
// so the unread badge appears on their side.
export async function setRequestStatus(formData) {
  const admin = await requireAdmin();

  const parsed = statusSchema.safeParse({
    requestId: formData.get("requestId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  const current = await db.packageRequest.findUnique({
    where: { id: parsed.data.requestId },
    select: { id: true, status: true },
  });
  if (!current) return;

  // Same status again: nothing to do, no duplicate message.
  if (current.status === parsed.data.status) return;

  await db.$transaction([
    db.packageRequest.update({
      where: { id: current.id },
      data: { status: parsed.data.status },
    }),
    db.message.create({
      data: {
        requestId: current.id,
        senderId: admin.id,
        body: STATUS_NOTICE[parsed.data.status],
      },
    }),
  ]);

  refresh();
}

// The owner opened a chat: mark the customer's messages as read.
export async function markRequestReadAdmin(requestId) {
  await requireAdmin();

  const parsed = idSchema.safeParse(requestId);
  if (!parsed.success) return;

  const { count } = await db.message.updateMany({
    where: {
      requestId: parsed.data,
      readAt: null,
      sender: { role: "CUSTOMER" },
    },
    data: { readAt: new Date() },
  });

  if (count > 0) revalidatePath("/admin", "layout"); // refresh the sidebar number
}