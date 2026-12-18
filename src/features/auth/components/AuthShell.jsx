export default function AuthShell({ title, subtitle, footer, children }) {
  return (
    <main className="page auth-page">
      <div className="auth-shell">
        <aside className="auth-aside" aria-hidden="true" />

        <section className="auth-main">
          <h1 className="auth-title" dir="auto">{title}</h1>
          <p className="auth-sub" dir="auto">{subtitle}</p>
          {children}
          <p className="auth-alt" dir="auto">{footer}</p>
        </section>
      </div>
    </main>
  );
}