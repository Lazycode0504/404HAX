'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GuestbookPanel,
  SecretFileModal,
  SectorRunnerGame,
} from '@/components/stubs';
import { TerminalShell } from './TerminalShell';
import { BootSequence } from './BootSequence';
import { DirectoryTree } from './DirectoryTree';
import { CommandLine } from './CommandLine';
import { ModalOverlay } from './ModalOverlay';
import {
  TerminalStateProvider,
  useTerminalState,
} from './TerminalStateContext';

interface NotFoundTerminalProps {
  missingPath?: string;
}

function RecoveryLogInlinePanel({ onClose }: { onClose: () => void }) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <section
      role="region"
      aria-label="RECOVERY_LOG.TXT"
      style={{
        marginTop: '0.75rem',
        border: '1px solid var(--bezel)',
        padding: '0.75rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.5rem',
        }}
      >
        <strong>RECOVERY_LOG.TXT</strong>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          style={{
            border: '1px solid var(--bezel)',
            padding: '0.1rem 0.45rem',
          }}
        >
          Close [ESC]
        </button>
      </div>
      <p style={{ color: 'var(--bezel)' }}>
        [RECOVERY_LOG.TXT inline viewer — Phase 6]
      </p>
    </section>
  );
}

function NotFoundTerminalInner({ missingPath }: NotFoundTerminalProps) {
  const [bootDone, setBootDone] = useState(false);
  const { activeView, closeView, revealSecret } = useTerminalState();

  const handleBootDone = useCallback(() => {
    setBootDone(true);
  }, []);

  return (
    <TerminalShell
      missingPath={missingPath}
      onRevealSecret={() => revealSecret(true)}
      commandSlot={<CommandLine />}
    >
      <BootSequence onDone={handleBootDone} />

      {bootDone && <DirectoryTree />}

      {activeView === 'recovery_log' && (
        <RecoveryLogInlinePanel onClose={closeView} />
      )}

      {activeView === 'repair' && (
        <ModalOverlay title="REPAIR.EXE" onClose={closeView}>
          <SectorRunnerGame onClose={closeView} />
        </ModalOverlay>
      )}

      {activeView === 'guestbook' && (
        <ModalOverlay title="GUESTBOOK.LOG" onClose={closeView}>
          <GuestbookPanel onClose={closeView} />
        </ModalOverlay>
      )}

      {activeView === 'secret' && (
        <ModalOverlay title="SECTOR_00.SYS" onClose={closeView}>
          <SecretFileModal onClose={closeView} />
        </ModalOverlay>
      )}
    </TerminalShell>
  );
}

export function NotFoundTerminal({ missingPath }: NotFoundTerminalProps) {
  return (
    <TerminalStateProvider>
      <NotFoundTerminalInner missingPath={missingPath} />
    </TerminalStateProvider>
  );
}
