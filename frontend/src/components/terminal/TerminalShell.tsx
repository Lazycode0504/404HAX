'use client';

import { useCallback, type ReactNode } from 'react';
import Link from 'next/link';
import { TopStatusBar } from './TopStatusBar';
import { useLedClicks } from './useLedClicks';
import styles from './TerminalShell.module.css';

interface TerminalShellProps {
  missingPath?: string;
  onRevealSecret?: () => void;
  commandSlot?: ReactNode;
  children: ReactNode;
}

export function TerminalShell({
  missingPath,
  onRevealSecret,
  commandSlot,
  children,
}: TerminalShellProps) {
  const handleUnlock = useCallback(() => {
    onRevealSecret?.();
  }, [onRevealSecret]);

  const { ledActive, handleLedClick } = useLedClicks(handleUnlock);

  return (
    <div className={styles.bezel} role="main" aria-label="Disk recovery terminal">
      {/* ── Top hardware status bar ── */}
      <TopStatusBar ledActive={ledActive} onLedClick={handleLedClick} />

      {/* ── HOME / ESCAPE — always above the fold, never scrolls away ── */}
      <div className={styles.escapeBand}>
        <Link
          href="/"
          className={styles.escapeBtn}
          aria-label="Return to home — works without browser history"
        >
          ⌂ HOME / ESCAPE
        </Link>
        {missingPath && (
          <span className={styles.errPath} aria-label={`Missing path: ${missingPath}`}>
            ERR: <span className="path-wrap">{missingPath}</span>
          </span>
        )}
      </div>

      {/* ── Main screen content area ── */}
      <div className={styles.screen}>{children}</div>

      {/* ── Command input region ── */}
      {commandSlot}
    </div>
  );
}
