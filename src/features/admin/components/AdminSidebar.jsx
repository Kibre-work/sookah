import { getCurrentUser } from "@/features/auth/session";
import { getUnreadCounts } from "@/features/requests/queries";
import { logOut } from "@/features/auth/actions";
import AdminLinks from "./AdminLinks";

// Shown only to admins. The pages themselves also check requireAdmin().
export default async function AdminSidebar() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return null;

  const { admin } = await getUnreadCounts();

  return (
    <aside className="admin-side">
      <p className="admin-brand">Sookah admin</p>

      <AdminLinks unread={admin} />

      <div className="admin-side-foot">
        <p className="admin-user" dir="auto">{user.name}</p>
        <form action={logOut}>
          <input type="hidden" name="lang" value="en" />
          <button type="submit" className="lang-btn">Log out</button>
        </form>
      </div>
    </aside>
  );
}