// src/app/archive/page.tsx — Valid /archive route (HTTP 200)
export default function ArchivePage() {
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
{`C:\\ARCHIVE> DIR
  Volume in drive A is ARCHIVE
  Directory of A:\\ARCHIVE

  .          <DIR>
  ..         <DIR>
  POSTS      <DIR>
  INDEX.TXT  2,048 bytes`}
      </pre>
      <p style={{ marginTop: "1.5rem" }}>
        <a href="/" style={{ color: "var(--crt-green)" }}>
          [← MOUNT HOME]
        </a>
      </p>
    </main>
  );
}
