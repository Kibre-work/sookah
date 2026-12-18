"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";
import { uploadProductImage, removeProductImage } from "@/shared/lib/storage";

const schema = z.object({
  nameEn: z.string().trim().min(1, "English name is required").max(80),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(80),
  descriptionEn: z.string().trim().max(500),
  descriptionAr: z.string().trim().max(500),
  price: z.coerce.number({ message: "Enter a price" }).min(0).max(100000),
  itemsEn: z.string().max(2000),
  itemsAr: z.string().max(2000),
});

function makeSlug(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "package"}-${crypto.randomBytes(2).toString("hex")}`;
}

// One item per line. Maximum 12 items, 100 characters each.
function toLines(text) {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((s) => s.slice(0, 100));
}

// English line 1 pairs with Arabic line 1, and so on.
// If an Arabic line is missing, the English text is used instead.
function buildItems(itemsEn, itemsAr) {
  const en = toLines(itemsEn);
  const ar = toLines(itemsAr);
  return en.map((textEn, i) => ({ textEn, textAr: ar[i] ?? textEn, sortOrder: i }));
}

function refresh() {
  revalidatePath("/admin/packages");
  updateTag("packages"); // tells the cached pages that packages changed
  revalidatePath("/[lang]", "layout");
}

// The owner adds a package. Used with useActionState.
export async function createPackage(_prev, formData) {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  const upload = await uploadProductImage(formData.get("image"));
  if (!upload.ok) return { error: upload.error };

  await db.package.create({
    data: {
      slug: makeSlug(data.nameEn),
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      priceFils: Math.round(data.price * 100),
      imageUrl: upload.url,
      isActive: formData.get("isActive") === "on",
      items: { create: buildItems(data.itemsEn, data.itemsAr) },
    },
  });

  refresh();
  redirect("/admin/packages");
}

// The owner updates a package. The items list is replaced by the new lines.
export async function updatePackage(_prev, formData) {
  await requireAdmin();

  const packageId = String(formData.get("packageId") ?? "");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || !packageId) {
    return {
      error: parsed.success ? "Package not found" : parsed.error.issues[0].message,
    };
  }
  const data = parsed.data;

  const pkg = await db.package.findUnique({
    where: { id: packageId },
    select: { id: true, imageUrl: true },
  });
  if (!pkg) return { error: "Package not found" };

  const upload = await uploadProductImage(formData.get("image"));
  if (!upload.ok) return { error: upload.error };

  await db.package.update({
    where: { id: pkg.id },
    data: {
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      priceFils: Math.round(data.price * 100),
      isActive: formData.get("isActive") === "on",
      ...(upload.url ? { imageUrl: upload.url } : {}),
      items: { deleteMany: {}, create: buildItems(data.itemsEn, data.itemsAr) },
    },
  });

  if (upload.url) await removeProductImage(pkg.imageUrl);

  refresh();
  redirect("/admin/packages");
}

const idSchema = z.object({ packageId: z.string().min(1).max(50) });

// Deletes a package. If customers already have requests for it, the
// package is only hidden, so their request history stays intact.
export async function deletePackage(formData) {
  await requireAdmin();

  const parsed = idSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const pkg = await db.package.findUnique({
    where: { id: parsed.data.packageId },
    select: { id: true, imageUrl: true, _count: { select: { requests: true } } },
  });
  if (!pkg) return;

  if (pkg._count.requests > 0) {
    await db.package.update({ where: { id: pkg.id }, data: { isActive: false } });
  } else {
    await db.package.delete({ where: { id: pkg.id } });
    await removeProductImage(pkg.imageUrl);
  }

  refresh();
}