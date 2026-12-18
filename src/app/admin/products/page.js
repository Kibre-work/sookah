import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAdminProducts } from "@/features/products/queries";
import { deleteProduct } from "@/features/products/actions";

async function ProductsContent() {
  const products = await getAdminProducts(); // checks requireAdmin()

  return (
    <main className="page">
      <div className="admin-head">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="request-meta">{products.length} items</p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          + Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="page-empty">No products yet.</p>
      ) : (
        <div className="ptable">
          <div className="ptable-head">
            <span></span>
            <span>Product</span>
            <span>Price</span>
            <span>Status</span>
            <span></span>
          </div>

          {products.map((p) => (
            <div key={p.id} className="prow">
              {p.imageUrl ? (
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  width={56}
                  height={56}
                  className="prow-thumb"
                />
              ) : (
                <span className="prow-thumb prow-thumb-empty" aria-hidden="true">
                  {p.name.charAt(0)}
                </span>
              )}

              <div className="prow-main">
                <span className="prow-name">{p.name}</span>
                <span className="prow-cat">{p.category}</span>
              </div>

              <span className="prow-price">AED {p.priceAed}</span>

              <span className="admin-badges">
                {p.isActive ? (
                  <span className="status-badge status-CONFIRMED">Visible</span>
                ) : (
                  <span className="status-badge status-CANCELLED">Hidden</span>
                )}
                {p.isTrending && (
                  <span className="status-badge status-NEW">Popular</span>
                )}
              </span>

              <div className="prow-actions">
                <Link href={`/admin/products/${p.id}/edit`} className="btn-sm btn-sm-main">
                  Edit
                </Link>
                <details className="prow-delete">
                  <summary className="btn-sm">Delete</summary>
                  <form action={deleteProduct} className="confirm-panel">
                    <p>Delete &quot;{p.name}&quot; permanently?</p>
                    <input type="hidden" name="productId" value={p.id} />
                    <button type="submit" className="btn-primary">Yes, delete</button>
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

export default function AdminProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsContent />
    </Suspense>
  );
}