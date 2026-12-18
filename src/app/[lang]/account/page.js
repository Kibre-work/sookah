import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCurrentUser } from "@/features/auth/session";
import { getFavoriteProducts } from "@/features/favorites/queries";
import { getMyRequests, getUnreadCounts } from "@/features/requests/queries";

const OPEN = ["NEW", "IN_PROGRESS", "CONFIRMED"];

function formatDate(date, lang) {
  return new Date(date).toLocaleString(lang === "ar" ? "ar-AE" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  });
}

// This part reads the login cookie, so it lives inside <Suspense>
async function OverviewContent({ params }) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const t = dict.account;
  const tr = dict.requests;

  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login`);
  if (user.role === "ADMIN") redirect("/admin"); // the owner uses the admin dashboard

  const [requests, saved, unread] = await Promise.all([
    getMyRequests(),
    getFavoriteProducts(),
    getUnreadCounts(),
  ]);

  const openCount = requests.filter((r) => OPEN.includes(r.status)).length;
  const firstName = user.name.trim().split(" ")[0];

  const cards = [
    { label: t.statOpen, value: openCount, href: `/${lang}/account/requests`, tone: "teal" },
    { label: t.statReplies, value: unread.mine, href: `/${lang}/account/requests`, tone: "red" },
    { label: t.statSaved, value: saved.length, href: `/${lang}/account/saved`, tone: "orange" },
  ];

  return (
    <main className="page">
      <h1 className="page-title" dir="auto">
        {t.welcome} {firstName}
      </h1>

      <section className="stat-grid">
        {cards.map((c) => (
          <Link key={c.tone} href={c.href} className={`stat-card stat-${c.tone}`}>
            <span className="stat-num">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </Link>
        ))}
      </section>

      <h2 className="row-title">{t.latest}</h2>

      {requests.length === 0 ? (
        <p className="page-empty" dir="auto">{tr.empty}</p>
      ) : (
        <>
          <ul className="request-list">
            {requests.slice(0, 3).map((r) => (
              <li key={r.id}>
                <Link href={`/${lang}/account/requests/${r.id}`} className="request-item">
                  <span className="request-name" dir="auto">
                    {r.packageName[lang] ?? r.packageName.en}
                  </span>
                  <span className="request-meta">
                    {tr[`kind${r.kind}`]} · {formatDate(r.createdAt, lang)}
                  </span>
                  <span className="admin-badges">
                    <span className={`status-badge status-${r.status}`}>
                      {tr[`status${r.status}`]}
                    </span>
                    {r.unread > 0 && (
                      <span className="status-badge status-unread">{tr.newReply}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {requests.length > 3 && (
            <p>
              <Link href={`/${lang}/account/requests`} className="back-link">
                {t.viewAll}
              </Link>
            </p>
          )}
        </>
      )}
    </main>
  );
}

export default function AccountPage({ params }) {
  return (
    <Suspense fallback={null}>
      <OverviewContent params={params} />
    </Suspense>
  );
}