import Link from "next/link";
import { getCurrentUser } from "@/features/auth/session";
import { getUnreadCounts } from "@/features/requests/queries";

// Visitors: Sign Up. Customers: a round avatar that opens their dashboard.
// Admins also get an Admin button (the admin area is English only).
export default async function AuthNav({ lang, t }) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href={`/${lang}/signup`} className="btn btn-primary">
        {t.signUp}
      </Link>
    );
  }

  const unread = await getUnreadCounts();
  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <div className="user-nav">
      {user.role === "ADMIN" && (
        <Link href="/admin" className="lang-btn">
          Admin
          {unread.admin > 0 && <span className="nav-badge">{unread.admin}</span>}
        </Link>
      )}

      <Link
        href={`/${lang}/account`}
        className="avatar-btn"
        aria-label={t.account}
        title={t.account}
      >
        {initial}
        {unread.mine > 0 && (
          <span className="nav-badge avatar-badge">{unread.mine}</span>
        )}
      </Link>
    </div>
  );
}