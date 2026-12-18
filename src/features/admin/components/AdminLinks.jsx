"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/requests", label: "Requests", badge: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/categories", label: "Categories" },
];



export default function AdminLinks({ unread }) {
  const pathname = usePathname();

  return (
    <nav className="admin-links" aria-label="Admin">
      {ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`admin-link${active ? " is-active" : ""}`}
          >
            {item.label}
            {item.badge && unread > 0 && <span className="nav-badge">{unread}</span>}
          </Link>
        );
      })}

     
    </nav>
  );
}