import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { getCurrentUser } from "@/features/auth/session";
import { getMyRequest } from "@/features/requests/queries";
import { markRequestRead, cancelRequest, hideRequest } from "@/features/requests/actions";
import MessageForm from "@/features/requests/components/MessageForm";
import AutoRefresh from "@/features/requests/components/AutoRefresh";
import MarkRead from "@/features/requests/components/MarkRead";

function formatDate(date, lang) {
  return new Date(date).toLocaleString(lang === "ar" ? "ar-AE" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  });
}

async function ChatContent({ params }) {
  const { lang, id } = await params;
  const t = getDictionary(lang).requests;

  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/login`);

  const request = await getMyRequest(id);
  if (!request) notFound();

  const closed = request.status === "COMPLETED" || request.status === "CANCELLED";

  return (
    <section className="chat">
      <Link href={`/${lang}/account/requests`} className="back-link">
        {t.back}
      </Link>

      <header className="chat-head">
        <div>
          <h1 className="page-title" dir="auto">
            {request.packageName[lang] ?? request.packageName.en}
          </h1>
          <p className="request-meta">{t[`kind${request.kind}`]}</p>
        </div>
        <span className={`status-badge status-${request.status}`}>
          {t[`status${request.status}`]}
        </span>
      </header>

      <div className="chat-box">
        {request.messages.length === 0 ? (
          <p className="page-empty" dir="auto">{t.noMessages}</p>
        ) : (
          request.messages.map((m) => (
            <div key={m.id} className={`msg ${m.mine ? "msg-mine" : "msg-them"}`}>
              <p className="msg-body" dir="auto">{m.body}</p>
              <span className="msg-time">
                {m.mine ? t.you : t.shop} · {formatDate(m.createdAt, lang)}
              </span>
            </div>
          ))
        )}
      </div>

      {closed ? (
        <p className="page-empty">{t.closed}</p>
      ) : (
        <MessageForm
          requestId={request.id}
          placeholder={t.placeholder}
          sendLabel={t.send}
        />
      )}

      <div className="request-tools">
        {!closed ? (
          <details className="confirm-box">
            <summary className="btn-secondary">{t.cancel}</summary>
            <form action={cancelRequest} className="confirm-panel">
              <p dir="auto">{t.cancelAsk}</p>
              <input type="hidden" name="requestId" value={request.id} />
              <input type="hidden" name="lang" value={lang} />
              <button type="submit" className="btn-primary">{t.cancelYes}</button>
            </form>
          </details>
        ) : (
          <form action={hideRequest}>
            <input type="hidden" name="requestId" value={request.id} />
            <input type="hidden" name="lang" value={lang} />
            <button type="submit" className="btn-secondary">{t.hide}</button>
          </form>
        )}
      </div>

      <MarkRead requestId={request.id} latestId={request.latestId} action={markRequestRead} />
      <AutoRefresh />
    </section>
  );
}

export default function ChatPage({ params }) {
  return (
    <main className="page">
      <Suspense fallback={null}>
        <ChatContent params={params} />
      </Suspense>
    </main>
  );
}