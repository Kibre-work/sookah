import { Suspense } from "react";
import Link from "next/link";
import { getAdminRequests } from "@/features/admin/queries";

import { STATUS_LABELS, KIND_LABELS, formatDate } from "@/features/admin/labels";

const FILTERS = [["", "All"], ...Object.entries(STATUS_LABELS)];

async function RequestsContent({ searchParams }) {
  const { status } = await searchParams;
  const requests = await getAdminRequests(status); // checks requireAdmin()

  return (
    <>
      
      <main className="page">
        <h1 className="page-title">Requests</h1>

        <nav className="admin-filters" aria-label="Filter by status">
          {FILTERS.map(([value, label]) => {
            const active = (status ?? "") === value;
            return (
              <Link
                key={value || "all"}
                href={value ? `/admin/requests?status=${value}` : "/admin/requests"}
                className={`admin-filter${active ? " is-active" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        {requests.length === 0 ? (
          <p className="page-empty">No requests here.</p>
        ) : (
          <ul className="request-list">
            {requests.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/requests/${r.id}`} className="request-item">
                  <span className="request-name">
                    {r.customerName} · {r.packageName}
                  </span>
                  <span className="request-meta">
                    {KIND_LABELS[r.kind]} · {r.messageCount} messages · {formatDate(r.updatedAt)}
                  </span>
                  {r.lastText && (
                    <span className="request-meta" dir="auto">
                      “{r.lastText.slice(0, 90)}”
                    </span>
                  )}
                  <span className="admin-badges">
                    <span className={`status-badge status-${r.status}`}>
                      {STATUS_LABELS[r.status]}
                    </span>
                    {r.waitingForReply && (
                      <span className="status-badge status-NEW">Needs reply</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

export default function AdminRequestsPage({ searchParams }) {
  return (
    <Suspense fallback={null}>
      <RequestsContent searchParams={searchParams} />
    </Suspense>
  );
}