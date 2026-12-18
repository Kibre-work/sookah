import { Suspense } from "react";
import Link from "next/link";
import { getAdminOverview } from "@/features/admin/queries";
import { STATUS_LABELS, KIND_LABELS, formatDate } from "@/features/admin/labels";
import AutoRefresh from "@/features/requests/components/AutoRefresh";

async function OverviewContent() {
  const o = await getAdminOverview(); // checks requireAdmin()

  const cards = [
    { label: "New requests", value: o.newCount, href: "/admin/requests?status=NEW", tone: "orange" },
    { label: "Needs a reply", value: o.needsReply, href: "/admin/requests", tone: "red" },
    { label: "In progress", value: o.inProgress, href: "/admin/requests?status=IN_PROGRESS", tone: "teal" },
    { label: "Completed this month", value: o.completedThisMonth, href: "/admin/requests?status=COMPLETED", tone: "green" },
  ];

  return (
    <main className="page">
      <h1 className="page-title">Overview</h1>

      <section className="stat-grid">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`stat-card stat-${c.tone}`}>
            <span className="stat-num">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </Link>
        ))}
      </section>

      <h2 className="row-title">Latest requests</h2>
      {o.recent.length === 0 ? (
        <p className="page-empty">No requests yet.</p>
      ) : (
        <ul className="request-list">
          {o.recent.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/requests/${r.id}`} className="request-item">
                <span className="request-name">
                  {r.customerName} · {r.packageName}
                </span>
                <span className="request-meta">
                  {KIND_LABELS[r.kind]} · {formatDate(r.updatedAt)}
                </span>
                <span className="admin-badges">
                  <span className={`status-badge status-${r.status}`}>
                    {STATUS_LABELS[r.status]}
                  </span>
                  {r.unread > 0 && (
                    <span className="status-badge status-unread">{r.unread} new</span>
                  )}
                  {r.waitingForReply && (
                    <span className="status-badge status-NEW">Needs reply</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <AutoRefresh />
    </main>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={null}>
      <OverviewContent />
    </Suspense>
  );
  
}