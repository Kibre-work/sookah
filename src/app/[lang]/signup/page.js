import Link from "next/link";
import { getDictionary } from "@/shared/i18n/dictionaries";
import AuthShell from "@/features/auth/components/AuthShell";
import SignUpForm from "@/features/auth/components/SignUpForm";

export default async function SignUpPage({ params }) {
  const { lang } = await params;
  const t = getDictionary(lang).auth;

  return (
    <AuthShell
      lang={lang}
      title={t.title}
      subtitle={t.subtitleSignup}
      footer={
        <>
          {t.haveAccount}{" "}
          <Link href={`/${lang}/login`}>{t.logIn}</Link>
        </>
      }
    >
      <SignUpForm lang={lang} t={t} />
    </AuthShell>
  );
}