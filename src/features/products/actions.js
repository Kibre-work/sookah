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
  categoryId: z.string().min(1, "Choose a category").max(50),
  price: z.coerce.number({ message: "Enter a price" }).min(0).max(10000),
});

function makeSlug(name) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "product"}-${crypto.randomBytes(2).toString("hex")}`;
}

// The owner adds a product. Used with useActionState: (previousState, formData).
export async function createProduct(_prev, formData) {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }
  const data = parsed.data;

  const category = await db.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Choose a category" };

  const upload = await uploadProductImage(formData.get("image"));
  if (!upload.ok) return { error: upload.error };

  await db.product.create({
    data: {
      slug: makeSlug(data.nameEn),
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      priceFils: Math.round(data.price * 100),
      imageUrl: upload.url,
      categoryId: category.id,
      isTrending: formData.get("isTrending") === "on",
      isActive: formData.get("isActive") === "on",
    },
  });

  revalidatePath("/admin/products");
  updateTag("products"); // tells the cached menu that products changed
  revalidatePath("/[lang]", "layout");
  redirect("/admin/products");
}

const idSchema = z.object({ productId: z.string().min(1).max(50) });

// The owner deletes a product (and its photo). Favorites of it go too.
export async function deleteProduct(formData) {
  await requireAdmin();

  const parsed = idSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;

  const product = await db.product.findUnique({
    where: { id: parsed.data.productId },
    select: { id: true, imageUrl: true },
  });
  if (!product) return;

  await db.product.delete({ where: { id: product.id } });
  await removeProductImage(product.imageUrl);

  revalidatePath("/admin/products");
  updateTag("products"); // tells the cached menu that products changed
  revalidatePath("/[lang]", "layout");
}

// The owner updates a product. A new photo replaces the old one;
// without a new photo the old one stays.
export async function updateProduct(_prev, formData) {
  await requireAdmin();

  const productId = String(formData.get("productId") ?? "");
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success || !productId) {
    return {
      error: parsed.success ? "Product not found" : parsed.error.issues[0].message,
    };
  }
  const data = parsed.data;

  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, imageUrl: true },
  });
  if (!product) return { error: "Product not found" };

  const category = await db.category.findUnique({
    where: { id: data.categoryId },
    select: { id: true },
  });
  if (!category) return { error: "Choose a category" };

  const upload = await uploadProductImage(formData.get("image"));
  if (!upload.ok) return { error: upload.error };

  await db.product.update({
    where: { id: product.id },
    data: {
      nameEn: data.nameEn,
      nameAr: data.nameAr,
      descriptionEn: data.descriptionEn,
      descriptionAr: data.descriptionAr,
      priceFils: Math.round(data.price * 100),
      categoryId: category.id,
      isTrending: formData.get("isTrending") === "on",
      isActive: formData.get("isActive") === "on",
      ...(upload.url ? { imageUrl: upload.url } : {}),
    },
  });

  // a new photo was saved: remove the old one from storage
  if (upload.url) await removeProductImage(product.imageUrl);

  revalidatePath("/admin/products");
  updateTag("products"); // tells the cached menu that products changed
  revalidatePath("/[lang]", "layout");
  redirect("/admin/products");
}