import { Suspense } from 'react';
import { InsertDisk404 } from '@/components/terminal/InsertDisk404';

/**
 * Next.js App Router not-found boundary.
 * InsertDisk404 is a client component tree that calls usePathname()
 * which requires a Suspense boundary during static prerender.
 */
export default function NotFound() {
  return (
    <Suspense
      fallback={
        <main style={{ color: 'var(--amber)', background: 'var(--bg)', padding: '2rem', fontFamily: 'monospace' }}>
          <p>A:\RECOVERY&gt; MOUNTING...</p>
        </main>
      }
    >
      <InsertDisk404 />
    </Suspense>
  );
}
