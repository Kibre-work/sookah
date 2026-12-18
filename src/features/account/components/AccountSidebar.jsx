import { getCurrentUser } from "@/features/auth/session";
import { getUnreadCounts } from "@/features/requests/queries";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { logOut } from "@/features/auth/actions";
import AccountLinks from "./AccountLinks";

export default async function AccountSidebar({ lang }) {
  const user = await getCurrentUser();
  if (!user) return null; // the pages send visitors to the log-in page

  const dict = getDictionary(lang);
  const { mine } = await getUnreadCounts();
  const initial = user.name.trim().charAt(0).toUpperCase();

  return (
    <aside className="account-side">
      <div className="account-side-head">
        <div className="account-avatar" aria-hidden="true">{initial}</div>
        <div>
          <p className="account-side-name" dir="auto">{user.name}</p>
          <p className="account-side-email" dir="ltr">{user.email}</p>
        </div>
      </div>

      <AccountLinks
        lang={lang}
        unread={mine}
        labels={{
          overview: dict.account.overview,
          requests: dict.requests.title,
          saved: dict.account.savedTitle,
        }}
      />

      <form action={logOut}>
        <input type="hidden" name="lang" value={lang} />
        <button type="submit" className="lang-btn">{dict.header.logOut}</button>
      </form>
    </aside>
  );
}