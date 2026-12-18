import Link from "next/link";
import { getCurrentUser } from "@/features/auth/session";
import { createRequest } from "@/features/requests/actions";

// Server component: shows real buttons for logged-in customers,
// and links to the log-in page for visitors.
export default async function RequestButtons({ packageId, lang, t }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="request-actions">
        <Link href={`/${lang}/login`} className="btn btn-primary">{t.request}</Link>
        <Link href={`/${lang}/login`} className="btn btn-secondary">{t.ask}</Link>
      </div>
    );
  }

  return (
    <div className="request-actions">
      <form action={createRequest}>
        <input type="hidden" name="packageId" value={packageId} />
        <input type="hidden" name="kind" value="ORDER" />
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" className="btn btn-primary">{t.request}</button>
      </form>

      <form action={createRequest}>
        <input type="hidden" name="packageId" value={packageId} />
        <input type="hidden" name="kind" value="INQUIRY" />
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" className="btn btn-secondary">{t.ask}</button>
      </form>
    </div>
  );
}