import { Suspense } from "react";
import Link from "next/link";
import { getAdminCategoryList } from "@/features/categories/admin-queries";
import { deleteCategory } from "@/features/categories/actions";
import CategoryIcon from "@/features/menu/components/CategoryIcon";

async function CategoriesContent() {
  const categories = await getAdminCategoryList(); // checks requireAdmin()

  return (
    <main className="page">
      <div className="admin-head">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="request-meta">The tiles on the home page · {categories.length} tiles</p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-primary">
          + Add tile
        </Link>
      </div>

      {categories.length === 0 ? (
        <p className="page-empty">No tiles yet.</p>
      ) : (
        <div className="ptable">
          <div className="ptable-head">
            <span></span>
            <span>Tile</span>
            <span>Order</span>
            <span>Status</span>
            <span></span>
          </div>

          {categories.map((c) => (
            <div key={c.id} className="prow">
              <span className="prow-thumb prow-thumb-empty icon-thumb" aria-hidden="true">
                <CategoryIcon name={c.icon} size={24} />
              </span>

              <div className="prow-main">
                <span className="prow-name">{c.nameEn}</span>
                <span className="prow-cat">
                  {c.nameAr} · {c.productCount} products
                </span>
              </div>

              <span className="prow-price">{c.sortOrder}</span>

              <span className="admin-badges">
                {c.isActive ? (
                  <span className="status-badge status-CONFIRMED">Visible</span>
                ) : (
                  <span className="status-badge status-CANCELLED">Hidden</span>
                )}
              </span>

              <div className="prow-actions">
                <Link href={`/admin/categories/${c.id}/edit`} className="btn-sm btn-sm-main">
                  Edit
                </Link>
                <details className="prow-delete">
                  <summary className="btn-sm">Delete</summary>
                  <form action={deleteCategory} className="confirm-panel">
                    {c.productCount > 0 ? (
                      <p>
                        This tile has {c.productCount} product
                        {c.productCount > 1 ? "s" : ""}. Move or delete them
                        first, then you can delete the tile.
                      </p>
                    ) : (
                      <>
                        <p>Delete the tile &quot;{c.nameEn}&quot;?</p>
                        <input type="hidden" name="categoryId" value={c.id} />
                        <button type="submit" className="btn-primary">
                          Yes, delete
                        </button>
                      </>
                    )}
                  </form>
                </details>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={null}>
      <CategoriesContent />
    </Suspense>
  );
}