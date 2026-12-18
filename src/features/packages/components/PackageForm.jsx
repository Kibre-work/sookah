"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { createPackage, updatePackage } from "@/features/packages/actions";

function SubmitButton({ editing }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving..." : editing ? "Save changes" : "Save package"}
    </button>
  );
}

// pkg = undefined -> add a new package; pkg = {...} -> edit it.
export default function PackageForm({ pkg }) {
  const editing = Boolean(pkg);
  const [state, formAction] = useActionState(
    editing ? updatePackage : createPackage,
    null
  );

  return (
    <form action={formAction} className="pform">
      {editing && <input type="hidden" name="packageId" value={pkg.id} />}

      <label>
        Name (English)
        <input name="nameEn" required maxLength={80} defaultValue={pkg?.nameEn} />
      </label>

      <label>
        Name (Arabic)
        <input name="nameAr" required maxLength={80} dir="rtl" defaultValue={pkg?.nameAr} />
      </label>

      <label>
        Description (English)
        <textarea name="descriptionEn" rows={3} maxLength={500} defaultValue={pkg?.descriptionEn} />
      </label>

      <label>
        Description (Arabic)
        <textarea name="descriptionAr" rows={3} maxLength={500} dir="rtl" defaultValue={pkg?.descriptionAr} />
      </label>

      <label>
        What&apos;s inside (English), one item per line
        <textarea
          name="itemsEn"
          rows={5}
          maxLength={2000}
          placeholder={"Fresh roasted beans 250g\nCoffee Academy brochure\nHandwritten card"}
          defaultValue={pkg?.itemsEn}
        />
      </label>

      <label>
        What&apos;s inside (Arabic), same order, one item per line
        <textarea name="itemsAr" rows={5} maxLength={2000} dir="rtl" defaultValue={pkg?.itemsAr} />
      </label>

      <label>
        Price (AED)
        <input name="price" type="number" step="0.5" min="0" required defaultValue={pkg?.price} />
      </label>

      {editing && pkg.imageUrl && (
        <div>
          <p className="pform-note">Current photo</p>
          <Image
            src={pkg.imageUrl}
            alt={pkg.nameEn}
            width={120}
            height={120}
            className="product-thumb"
          />
        </div>
      )}

      <label>
        {editing
          ? "New photo (leave empty to keep the current one)"
          : "Photo (JPG, PNG or WebP, up to 5 MB)"}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>

      <label className="pform-check">
        <input name="isActive" type="checkbox" defaultChecked={pkg ? pkg.isActive : true} />
        Visible to customers
      </label>

      {state?.error && <p className="pform-error" role="alert">{state.error}</p>}

      <SubmitButton editing={editing} />
    </form>
  );
}