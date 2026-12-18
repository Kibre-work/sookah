"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { createProduct, updateProduct } from "@/features/products/actions";

function SubmitButton({ editing }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving..." : editing ? "Save changes" : "Save product"}
    </button>
  );
}

// product = undefined -> add a new product; product = {...} -> edit it.
export default function ProductForm({ categories, product }) {
  const editing = Boolean(product);
  const [state, formAction] = useActionState(
    editing ? updateProduct : createProduct,
    null
  );

  return (
    <form action={formAction} className="pform">
      {editing && <input type="hidden" name="productId" value={product.id} />}

      <label>
        Name (English)
        <input name="nameEn" required maxLength={80} defaultValue={product?.nameEn} />
      </label>

      <label>
        Name (Arabic)
        <input name="nameAr" required maxLength={80} dir="rtl" defaultValue={product?.nameAr} />
      </label>

      <label>
        Description (English)
        <textarea name="descriptionEn" rows={3} maxLength={500} defaultValue={product?.descriptionEn} />
      </label>

      <label>
        Description (Arabic)
        <textarea name="descriptionAr" rows={3} maxLength={500} dir="rtl" defaultValue={product?.descriptionAr} />
      </label>

      <label>
        Category
        <select name="categoryId" required defaultValue={product?.categoryId ?? ""}>
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nameEn}</option>
          ))}
        </select>
      </label>

      <label>
        Price (AED)
        <input name="price" type="number" step="0.5" min="0" required defaultValue={product?.price} />
      </label>

      {editing && product.imageUrl && (
        <div>
          <p className="pform-note">Current photo</p>
          <Image
            src={product.imageUrl}
            alt={product.nameEn}
            width={120}
            height={120}
            className="product-thumb"
          />
        </div>
      )}

      <label>
        {editing ? "New photo (leave empty to keep the current one)" : "Photo (JPG, PNG or WebP, up to 5 MB)"}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>

      <label className="pform-check">
        <input name="isActive" type="checkbox" defaultChecked={product ? product.isActive : true} />
        Visible on the menu
      </label>

      <label className="pform-check">
        <input name="isTrending" type="checkbox" defaultChecked={product?.isTrending} />
        Show as Most Popular
      </label>

      {state?.error && <p className="pform-error" role="alert">{state.error}</p>}

      <SubmitButton editing={editing} />
    </form>
  );
}