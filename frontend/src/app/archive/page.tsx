import Link from 'next/link';

export default function ArchivePage() {
  return (
    <main>
      <h1>Archive</h1>
      <p>
        Recovered disk snapshots and legacy sector logs live here.
        <br />
        This valid endpoint exists for routing and fuzzy-match recovery.
      </p>
      <Link href="/">Back to Home</Link>
    </main>
  );
}
