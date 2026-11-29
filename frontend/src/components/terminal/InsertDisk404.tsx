'use client';

import { useCallback, useState } from 'react';
import { useClientPathname } from '@/hooks/useClientPathname';
import {
  GuestbookPanel,
  SecretFileModal,
  SectorRunnerGame,
} from './integrations';
import { TerminalShell } from './TerminalShell';
import { BootSequence } from './BootSequence';
import { DirectoryTree } from './DirectoryTree';
import { RecoveryLog } from './RecoveryLog';
import { CommandLine } from './CommandLine';
import { ModalOverlay } from './ModalOverlay';
import {
  TerminalStateProvider,
  useTerminalState,
} from './TerminalStateContext';

function InsertDisk404Inner() {
  const pathname = useClientPathname();
  const [bootDone, setBootDone] = useState(false);
  const { activeView, closeView, revealSecret } = useTerminalState();

  const handleBootDone = useCallback(() => {
    setBootDone(true);
  }, []);

  return (
    <TerminalShell
      missingPath={pathname}
      onRevealSecret={() => revealSecret(true)}
      commandSlot={<CommandLine />}
    >
      <BootSequence onDone={handleBootDone} />

      {bootDone && <DirectoryTree />}

      {activeView === 'recovery_log' && <RecoveryLog onClose={closeView} />}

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

export function InsertDisk404() {
  return (
    <TerminalStateProvider>
      <InsertDisk404Inner />
    </TerminalStateProvider>
  );
}
