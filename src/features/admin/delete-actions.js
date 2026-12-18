"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";

const schema = z.object({ requestId: z.string().min(1).max(50) });

// Owner only. Only CLOSED requests can be deleted, and the messages go with them.
export async function deleteRequest(formData) {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  await db.packageRequest.deleteMany({
    where: {
      id: parsed.data.requestId,
      status: { in: ["COMPLETED", "CANCELLED"] },
    },
  });

  revalidatePath("/admin", "layout");
  revalidatePath("/[lang]", "layout");
  redirect("/admin/requests");
}