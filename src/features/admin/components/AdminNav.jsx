import Link from "next/link";
import { logOut } from "@/features/auth/actions";

export default function AdminNav() {
  return (
    <header className="admin-bar">
      <Link href="/admin/requests" className="admin-brand">
        Sookah admin
      </Link>
      <form action={logOut}>
        <input type="hidden" name="lang" value="en" />
        <button type="submit" className="lang-btn">Log out</button>
      </form>
    </header>
  );
}