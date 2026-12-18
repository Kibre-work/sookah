import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAdminPackages } from "@/features/packages/admin-queries";
import { deletePackage } from "@/features/packages/actions";

async function PackagesContent() {
  const packages = await getAdminPackages(); // checks requireAdmin()

  return (
    <main className="page">
      <div className="admin-head">
        <div>
          <h1 className="page-title">Gift packages</h1>
          <p className="request-meta">{packages.length} packages</p>
        </div>
        <Link href="/admin/packages/new" className="btn btn-primary">
          + Add package
        </Link>
      </div>

      {packages.length === 0 ? (
        <p className="page-empty">No packages yet.</p>
      ) : (
        <div className="ptable">
          <div className="ptable-head">
            <span></span>
            <span>Package</span>
            <span>Price</span>
            <span>Status</span>
            <span></span>
          </div>

          {packages.map((p) => (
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
                <span className="prow-cat">
                  {p.itemCount} items · {p.requestCount} requests
                </span>
              </div>

              <span className="prow-price">AED {p.priceAed}</span>

              <span className="admin-badges">
                {p.isActive ? (
                  <span className="status-badge status-CONFIRMED">Visible</span>
                ) : (
                  <span className="status-badge status-CANCELLED">Hidden</span>
                )}
              </span>

              <div className="prow-actions">
                <Link href={`/admin/packages/${p.id}/edit`} className="btn-sm btn-sm-main">
                  Edit
                </Link>
                <details className="prow-delete">
                  <summary className="btn-sm">Delete</summary>
                  <form action={deletePackage} className="confirm-panel">
                    <p>
                      Delete &quot;{p.name}&quot;?
                      {p.requestCount > 0 &&
                        " It has customer requests, so it will be hidden instead."}
                    </p>
                    <input type="hidden" name="packageId" value={p.id} />
                    <button type="submit" className="btn-primary">
                      {p.requestCount > 0 ? "Yes, hide it" : "Yes, delete"}
                    </button>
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

export default function AdminPackagesPage() {
  return (
    <Suspense fallback={null}>
      <PackagesContent />
    </Suspense>
  );
}