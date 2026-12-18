"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/shared/lib/db";
import { requireAdmin } from "@/features/auth/guards";
import { CATEGORY_ICONS } from "@/features/categories/icons";

const schema = z.object({
  nameEn: z.string().trim().min(1, "English name is required").max(40),
  nameAr: z.string().trim().min(1, "Arabic name is required").max(40),
  icon: z.enum(CATEGORY_ICONS, { message: "Choose an icon" }),
  href: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-zA-Z0-9\-_/#]*$/, "The link can only use letters, numbers and - _ / #"),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

// "/menu" -> "menu". An empty link opens the menu.
function cleanHref(href) {
  return href.replace(/^\/+/, "") || "menu";
}

async function uniqueSlug(name) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "category";

  const exists = await db.category.findUnique({ where: { slug: base } });
  return exists ? `${base}-${crypto.randomBytes(2).toString("hex")}` : base;
}

function refresh() {
  revalidatePath("/admin/categories");
  updateTag("categories"); // tells the cached home page that tiles changed
  revalidatePath("/[lang]", "layout");
}

export async function createCategory(_prev, formData) {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const data = parsed.data;

  await db.category.create({
    data: {
      slug: await uniqueSlug(data.nameEn),
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      icon: data.icon,
      href: cleanHref(data.href),
      sortOrder: data.sortOrder,
      isActive: formData.get("isActive") === "on",
    },
  });

  refresh();
  redirect("/admin/categories");
}

export async function updateCategory(_prev, formData) {
  await requireAdmin();

  const categoryId = String(formData.get("categoryId") ?? "");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || !categoryId) {
    return {
      error: parsed.success ? "Category not found" : parsed.error.issues[0].message,
    };
  }
  const data = parsed.data;

  const category = await db.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Category not found" };

  // the slug is never changed, so existing links keep working
  await db.category.update({
    where: { id: category.id },
    data: {
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      icon: data.icon,
      href: cleanHref(data.href),
      sortOrder: data.sortOrder,
      isActive: formData.get("isActive") === "on",
    },
  });

  refresh();
  redirect("/admin/categories");
}

const idSchema = z.object({ categoryId: z.string().min(1).max(50) });

// Deletes a tile. Not allowed while products still belong to it.
export async function deleteCategory(formData) {
  await requireAdmin();

  const parsed = idSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const productCount = await db.product.count({
    where: { categoryId: parsed.data.categoryId },
  });
  if (productCount > 0) return;

  await db.category.deleteMany({ where: { id: parsed.data.categoryId } });

  refresh();
}