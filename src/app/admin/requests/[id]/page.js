import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminRequest } from "@/features/admin/queries";
import { setRequestStatus, markRequestReadAdmin } from "@/features/admin/actions";
import { deleteRequest } from "@/features/admin/delete-actions";

import AdminMessageForm from "@/features/admin/components/AdminMessageForm";
import AutoRefresh from "@/features/requests/components/AutoRefresh";
import MarkRead from "@/features/requests/components/MarkRead";
import { STATUS_LABELS, KIND_LABELS, formatDate } from "@/features/admin/labels";

async function RequestContent({ params }) {
  const { id } = await params;
  const request = await getAdminRequest(id); // checks requireAdmin()
  if (!request) notFound();

  const closed = request.status === "COMPLETED" || request.status === "CANCELLED";

  return (
    <main className="page">
      <section className="chat">
        <Link href="/admin/requests" className="back-link">
          Back to all requests
        </Link>

        <header className="chat-head">
          <div>
            <h1 className="page-title">{request.packageName}</h1>
            <p className="request-meta">
              {KIND_LABELS[request.kind]} · {request.customerName} ({request.customerEmail})
            </p>
          </div>
          <span className={`status-badge status-${request.status}`}>
            {STATUS_LABELS[request.status]}
          </span>
        </header>

        <form action={setRequestStatus} className="admin-status">
          <input type="hidden" name="requestId" value={request.id} />
          <select name="status" defaultValue={request.status}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-secondary">Update status</button>
        </form>

        <div className="chat-box">
          {request.messages.length === 0 ? (
            <p className="page-empty">No messages yet.</p>
          ) : (
            request.messages.map((m) => (
              <div key={m.id} className={`msg ${m.mine ? "msg-mine" : "msg-them"}`}>
                <p className="msg-body" dir="auto">{m.body}</p>
                <span className="msg-time">
                  {m.mine ? "You" : request.customerName} · {formatDate(m.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>

        <AdminMessageForm requestId={request.id} />

        {closed && (
          <div className="request-tools">
            <details className="confirm-box">
              <summary className="btn-secondary">Delete this request</summary>
              <form action={deleteRequest} className="confirm-panel">
                <p>Delete permanently? The chat will be removed and this cannot be undone.</p>
                <input type="hidden" name="requestId" value={request.id} />
                <button type="submit" className="btn-primary">Yes, delete permanently</button>
              </form>
            </details>
          </div>
        )}

        <MarkRead
          requestId={request.id}
          latestId={request.latestId}
          action={markRequestReadAdmin}
        />
        <AutoRefresh />
      </section>
    </main>
  );
}

export default function AdminRequestPage({ params }) {
  return (
    <Suspense fallback={null}>
      <RequestContent params={params} />
    </Suspense>
  );
}