// src/app/about/page.tsx — Valid /about route (HTTP 200)
export default function AboutPage() {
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
{`C:\\ABOUT> TYPE ABOUT.TXT
  INSERT DISK 404
  haX.baby 404 Hackathon (Transmission #002)
  World: FILE 04-C — OLD COMPUTER

  Built in 24h during the sprint window.
  Late-1980s amber CRT disk recovery terminal.`}
      </pre>
      <p style={{ marginTop: "1.5rem" }}>
        <a href="/" style={{ color: "var(--crt-green)" }}>
          [← MOUNT HOME]
        </a>
      </p>
    </main>
  );
}
