// src/app/page.tsx — Minimal homepage (/)
// Real HTTP 200. Contains valid route links and broken demo links for testing Gate 1.
import Link from "next/link";

export default function HomePage() {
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
      <pre
        aria-label="Terminal header"
        style={{ color: "var(--crt-green)", marginBottom: "1.5rem" }}
      >
{`╔═══════════════════════════════════════╗
║  DRIVE A:\\  RECOVERY TERMINAL  v1.89  ║
╚═══════════════════════════════════════╝`}
      </pre>

      <p style={{ marginBottom: "1rem" }}>
        <span style={{ color: "var(--crt-bezel)" }}>C:\&gt; </span>
        Valid routes on this disk:
      </p>

      <ul style={{ listStyle: "none", padding: 0, marginBottom: "2rem" }}>
        {[
          { href: "/", label: "HOME               — / " },
          { href: "/archive", label: "ARCHIVE            — /archive" },
          { href: "/status", label: "STATUS             — /status" },
          { href: "/about", label: "ABOUT              — /about" },
        ].map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              style={{
                color: "var(--crt-green)",
                textDecoration: "none",
                display: "block",
                padding: "0.25rem 0",
              }}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <p style={{ color: "var(--crt-bezel)", marginBottom: "0.5rem" }}>
        {/* Broken demo links for Gate 1 verification */}
        C:\&gt; Test 404 routes (these MUST return HTTP 404):
      </p>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {["/nope", "/archve", "/deep/missing/sector"].map((path) => (
          <li key={path}>
            <Link
              href={path}
              style={{
                color: "var(--crt-amber)",
                textDecoration: "none",
                opacity: 0.7,
              }}
            >
              {path}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
