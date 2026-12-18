import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { site } from "@/shared/config/site";
import { CupIcon, GiftIcon, BagIcon } from "./icons";

function ShieldIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

export default function SiteFooter({ lang }) {
  const t = getDictionary(lang).footer;

  return (
    <footer className="site-footer">
      <div className="footer-bar">
        <Link href={`/${lang}`} aria-label={site.name}>
          <Image src="/sookah-logo1.png" alt={site.name} width={150} height={60} />
        </Link>

        <nav className="footer-links" aria-label="Footer">
        
          <a href={site.talabatUrl} target="_blank" rel="noopener noreferrer">
            <BagIcon size={20} />
            <span>{t.talabat}</span>
          </a>
          <a href={site.deliverooUrl} target="_blank" rel="noopener noreferrer">
            <BagIcon size={20} />
            <span>{t.deliveroo}</span>
          </a>
          <Link href={`/${lang}/privacy`}>
            <ShieldIcon />
            <span>{t.privacy}</span>
          </Link>
        </nav>
      </div>

      <p className="footer-copy">© 2026 Sookah. {t.rights}</p>
    </footer>
  );
}