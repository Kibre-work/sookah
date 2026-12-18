import "server-only";
import { cache } from "react";
import { db } from "@/shared/lib/db";
import { getCurrentUser } from "@/features/auth/session";

// Unread numbers for the header.
// mine  = replies from the shop that the customer has not read
// admin = messages from customers that the owner has not read (owner only)
export const getUnreadCounts = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return { mine: 0, admin: 0 };

  const mine = await db.message.count({
    where: {
      readAt: null,
      sender: { role: "ADMIN" },
      request: { userId: user.id, hiddenByCustomer: false },
    },
  });

  const admin =
    user.role === "ADMIN"
      ? await db.message.count({
          where: { readAt: null, sender: { role: "CUSTOMER" } },
        })
      : 0;

  return { mine, admin };
});

// All requests of the logged-in customer, newest activity first.
// Requests the customer removed from the list are left out.
export async function getMyRequests() {
  const user = await getCurrentUser();
  if (!user) return [];

  const rows = await db.packageRequest.findMany({
    where: { userId: user.id, hiddenByCustomer: false },
    orderBy: { updatedAt: "desc" },
    include: {
      giftPackage: { select: { nameEn: true, nameAr: true } },
      _count: {
        select: {
          messages: { where: { readAt: null, sender: { role: "ADMIN" } } },
        },
      },
    },
  });

  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    status: r.status,
    createdAt: r.createdAt,
    unread: r._count.messages,
    packageName: { en: r.giftPackage.nameEn, ar: r.giftPackage.nameAr },
  }));
}

// One request with its messages. The userId in "where" means a customer
// can never open somebody else's request.
export async function getMyRequest(id) {
  const user = await getCurrentUser();
  if (!user) return null;

  const r = await db.packageRequest.findFirst({
    where: { id, userId: user.id },
    include: {
      giftPackage: { select: { nameEn: true, nameAr: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!r) return null;

  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    packageName: { en: r.giftPackage.nameEn, ar: r.giftPackage.nameAr },
    latestId: r.messages.length ? r.messages[r.messages.length - 1].id : null,
    messages: r.messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt,
      mine: m.senderId === user.id,
    })),
  };
}