import Link from 'next/link';

export default function StatusPage() {
  return (
    <main>
      <h1>Status</h1>
      <p>
        System diagnostic telemetry for Drive A: and sector health.
        <br />
        This valid endpoint exists for routing and fuzzy-match recovery.
      </p>
      <Link href="/">Back to Home</Link>
    </main>
  );
}
