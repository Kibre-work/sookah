import Link from "next/link";
import { getDictionary } from "@/shared/i18n/dictionaries";
import AuthShell from "@/features/auth/components/AuthShell";
import LogInForm from "@/features/auth/components/LogInForm";

export default async function LogInPage({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).auth;

  return (
    <AuthShell
      lang={lang}
      title={t.loginTitle}
      subtitle={t.subtitleLogin}
      footer={
        <>
          {t.noAccount}{" "}
          <Link href={`/${lang}/signup`}>{t.createAccount}</Link>
        </>
      }
    >
      <LogInForm lang={lang} t={t} />
    </AuthShell>
  );
}