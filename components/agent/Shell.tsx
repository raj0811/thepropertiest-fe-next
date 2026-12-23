import { css, fonts } from "./styles";

export default function Shell({ action, children }: { action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <main className="ag">
      <link rel="stylesheet" href={fonts} precedence="default" />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {/* A full page load on leaving, so these styles never carry over. */}
      <div className="top">
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/images/logo.png" alt="" width={38} height={38} />
          <h2>The Propertist</h2>
        </a>
        {action}
      </div>
      {children}
    </main>
  );
}
