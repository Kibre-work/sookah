import "server-only";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";
import { io } from "next/cache";

const STATUSES = ["NEW", "IN_PROGRESS", "CONFIRMED", "COMPLETED", "CANCELLED"];
const OPEN = ["NEW", "IN_PROGRESS", "CONFIRMED"];

// All requests for the owner. Optional filter by status.
export async function getAdminRequests(status) {
  await requireAdmin();

  const rows = await db.packageRequest.findMany({
    where: STATUSES.includes(status) ? { status } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      user: { select: { name: true, email: true } },
      giftPackage: { select: { nameEn: true } },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { body: true, senderId: true, createdAt: true },
      },
      _count: { select: { messages: true } },
    },
  });

  return rows.map((r) => {
    const last = r.messages[0];
    return {
      id: r.id,
      kind: r.kind,
      status: r.status,
      updatedAt: r.updatedAt,
      customerName: r.user.name,
      customerEmail: r.user.email,
      packageName: r.giftPackage.nameEn,
      messageCount: r._count.messages,
      lastText: last?.body ?? "",
      // true = the customer wrote last, so the owner should answer.
      // A closed request (completed / cancelled) never needs a reply.
      waitingForReply:
        OPEN.includes(r.status) &&
        (last ? last.senderId === r.userId : r.status === "NEW"),
    };
  });
}

// One request with the whole chat.
export async function getAdminRequest(id) {
  const admin = await requireAdmin();

  const r = await db.packageRequest.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true } },
      giftPackage: { select: { nameEn: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!r) return null;

  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    customerName: r.user.name,
    customerEmail: r.user.email,
    packageName: r.giftPackage.nameEn,
    latestId: r.messages.length ? r.messages[r.messages.length - 1].id : null,
    messages: r.messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt,
      mine: m.senderId === admin.id, // true = written by the owner
    })),
  };
}

// Numbers for the Overview page.
export async function getAdminOverview() {
  await requireAdmin();
  const requests = await getAdminRequests();

  await io(); // the current date is read at request time
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const count = (status) => requests.filter((r) => r.status === status).length;

  return {
    newCount: count("NEW"),
    inProgress: count("IN_PROGRESS"),
    needsReply: requests.filter((r) => r.waitingForReply).length,
    completedThisMonth: requests.filter(
      (r) => r.status === "COMPLETED" && r.updatedAt >= monthStart
    ).length,
    recent: requests.slice(0, 6),
  };
}