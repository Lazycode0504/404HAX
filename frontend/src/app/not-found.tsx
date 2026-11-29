import { headers } from 'next/headers';
import { TerminalShell } from '@/components/terminal/TerminalShell';

export default async function NotFound() {
  // Grab the attempted URL server-side so we can pass it to the boot sequence
  const headersList = await headers();
  const referer = headersList.get('x-invoke-path') ?? headersList.get('referer') ?? '';
  // next/server sets x-invoke-path; fallback to empty string
  const missingPath = referer.startsWith('/')
    ? referer
    : '(unknown path)';

  return (
    <TerminalShell missingPath={missingPath}>
      <p style={{ color: 'var(--bezel)' }}>ERR 404 — sector not found</p>
    </TerminalShell>
  );
}
