"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AccountLinks({ lang, unread, labels }) {
  const pathname = usePathname();

  const items = [
    { href: `/${lang}/account`, label: labels.overview, exact: true },
    { href: `/${lang}/account/requests`, label: labels.requests, badge: true },
    { href: `/${lang}/account/saved`, label: labels.saved },
  ];

  return (
    <nav className="admin-links" aria-label="Account">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`account-link${active ? " is-active" : ""}`}
          >
            {item.label}
            {item.badge && unread > 0 && <span className="nav-badge">{unread}</span>}
          </Link>
        );
      })}
    </nav>
  );
}