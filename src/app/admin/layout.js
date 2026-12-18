import { Suspense } from "react";
import { Nunito } from "next/font/google";
import "../globals.css";
import AdminSidebar from "@/features/admin/components/AdminSidebar";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

export const metadata = {
  title: "Sookah admin",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <html lang="en" dir="ltr" className={nunito.variable}>
      <body>
        <div className="admin-layout">
          <Suspense fallback={<aside className="admin-side" />}>
            <AdminSidebar />
          </Suspense>
          <div className="admin-content">{children}</div>
        </div>
      </body>
    </html>
  );
}