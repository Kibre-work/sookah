import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCurrentUser } from "@/features/auth/session";
import { getMyRequests } from "@/features/requests/queries";
import AutoRefresh from "@/features/requests/components/AutoRefresh";

function formatDate(date, lang) {
  return new Date(date).toLocaleString(lang === "ar" ? "ar-AE" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  });
}

async function RequestsContent({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).requests;

  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login`);

  const requests = await getMyRequests();

  return (
    <>
      <h1 className="page-title">{t.title}</h1>

      {requests.length === 0 ? (
        <p className="page-empty" dir="auto">{t.empty}</p>
      ) : (
        <ul className="request-list">
          {requests.map((r) => (
            <li key={r.id}>
              <Link href={`/${lang}/account/requests/${r.id}`} className="request-item">
                <span className="request-name" dir="auto">
                  {r.packageName[lang] ?? r.packageName.en}
                </span>
                <span className="request-meta">
                  {t[`kind${r.kind}`]} · {formatDate(r.createdAt, lang)}
                </span>
                <span className="admin-badges">
                  <span className={`status-badge status-${r.status}`}>
                    {t[`status${r.status}`]}
                  </span>
                  {r.unread > 0 && (
                    <span className="status-badge status-unread">{t.newReply}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <AutoRefresh />
    </>
  );
}

export default function RequestsPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={null}>
        <RequestsContent params={params} />
      </Suspense>
    </main>
  );
}