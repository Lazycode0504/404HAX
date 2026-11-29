// src/app/status/page.tsx — Valid /status route (HTTP 200)
export default function StatusPage() {
  return (
    <main
      style={{
        fontFamily: "var(--font-mono)",
        background: "var(--crt-bg)",
        color: "var(--crt-amber)",
        minHeight: "100vh",
        padding: "2rem",
        maxWidth: "72ch",
        margin: "0 auto",
      }}
    >
      <pre style={{ color: "var(--crt-green)" }}>
{`C:\\STATUS> SYSCHECK
  DRIVE A: ............ [OK]
  DRIVE B: ............ [MISSING]
  MEMORY:  640K        [OK]
  CLOCK:   RUNNING     [OK]
  NETWORK: ONLINE      [OK]`}
      </pre>
      <p style={{ marginTop: "1.5rem" }}>
        <a href="/" style={{ color: "var(--crt-green)" }}>
          [← MOUNT HOME]
        </a>
      </p>
    </main>
  );
}
