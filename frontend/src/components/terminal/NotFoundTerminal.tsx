'use client';

import { useCallback, useState } from 'react';
import { TerminalShell } from './TerminalShell';
import { BootSequence } from './BootSequence';

interface NotFoundTerminalProps {
  missingPath?: string;
}

export function NotFoundTerminal({ missingPath }: NotFoundTerminalProps) {
  const [bootDone, setBootDone] = useState(false);

  const handleBootDone = useCallback(() => {
    setBootDone(true);
  }, []);

  return (
    <TerminalShell missingPath={missingPath}>
      <BootSequence onDone={handleBootDone} />
      {bootDone && (
        <div data-slot="directory-area" aria-label="Recovered directory">
          <p style={{ color: 'var(--bezel)', marginTop: '0.5rem' }}>
            [DIRECTORY READY — PHASE 4]
          </p>
        </div>
      )}
    </TerminalShell>
  );
}
