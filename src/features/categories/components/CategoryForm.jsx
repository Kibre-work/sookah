"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import CategoryIcon from "@/features/menu/components/CategoryIcon";
import { CATEGORY_ICONS } from "@/features/categories/icons";
import { createCategory, updateCategory } from "@/features/categories/actions";

function SubmitButton({ editing }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "Saving..." : editing ? "Save changes" : "Save tile"}
    </button>
  );
}

// category = undefined -> add a tile; category = {...} -> edit it.
export default function CategoryForm({ category }) {
  const editing = Boolean(category);
  const [state, formAction] = useActionState(
    editing ? updateCategory : createCategory,
    null
  );

  return (
    <form action={formAction} className="pform">
      {editing && <input type="hidden" name="categoryId" value={category.id} />}

      <label>
        Name (English)
        <input name="nameEn" required maxLength={40} defaultValue={category?.nameEn} />
      </label>

      <label>
        Name (Arabic)
        <input name="nameAr" required maxLength={40} dir="rtl" defaultValue={category?.nameAr} />
      </label>

      <fieldset className="icon-picker">
        <legend>Icon</legend>
        <div className="icon-grid">
          {CATEGORY_ICONS.map((key) => (
            <label key={key} className="icon-option">
              <input
                type="radio"
                name="icon"
                value={key}
                required
                defaultChecked={(category?.icon ?? "hot") === key}
              />
              <span className="icon-box">
                <CategoryIcon name={key} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label>
        Link (the page the tile opens, without the language)
        <input
          name="href"
          maxLength={60}
          placeholder="menu"
          defaultValue={category?.href ?? "menu"}
        />
        <span className="pform-note">Examples: menu, packages</span>
      </label>

      <label>
        Order (smaller numbers come first)
        <input
          name="sortOrder"
          type="number"
          min="0"
          max="999"
          required
          defaultValue={category?.sortOrder ?? 10}
        />
      </label>

      <label className="pform-check">
        <input
          name="isActive"
          type="checkbox"
          defaultChecked={category ? category.isActive : true}
        />
        Visible on the home page
      </label>

      {state?.error && <p className="pform-error" role="alert">{state.error}</p>}

      <SubmitButton editing={editing} />
    </form>
  );
}