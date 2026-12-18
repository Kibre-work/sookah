import { Nunito, Cairo } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import SiteHeader from "@/shared/ui/SiteHeader";
import SiteFooter from "@/shared/ui/SiteFooter";
import { locales, isLocale, dirOf } from "@/shared/i18n/config";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "Sookah | Fresh Roasted Coffee",
    template: "%s | Sookah",
  },
  description:
    "Freshly roasted coffee, beans and gift packages in Abu Dhabi.",
  openGraph: {
    title: "Sookah | Fresh Roasted Coffee",
    description:
      "Freshly roasted coffee, beans and gift packages in Abu Dhabi.",
    siteName: "Sookah",
    locale: "en_AE",
    type: "website",
    images: ["/sookah-logo.png"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${nunito.variable} ${cairo.variable}`}
    >
      <body>
        <SiteHeader lang={lang} />
        {children}
        <SiteFooter lang={lang} />
      </body>
    </html>
  );
}