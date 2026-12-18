import { Suspense } from "react";
import AccountSidebar from "@/features/account/components/AccountSidebar";

export default async function AccountLayout({ children, params }) {
  const { lang } = await params;

  return (
    <div className="account-layout">
      <Suspense fallback={<aside className="account-side" />}>
        <AccountSidebar lang={lang} />
      </Suspense>
      <div className="account-content">{children}</div>
    </div>
  );
}