'use client';

import { useState, useCallback, type ReactNode, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { TopStatusBar } from './TopStatusBar';
import styles from './TerminalShell.module.css';

interface TerminalShellProps {
  missingPath?: string;
  children: ReactNode;
}

export function TerminalShell({ missingPath, children }: TerminalShellProps) {
  const [ledCount, setLedCount] = useState(0);
  const [cmdInput, setCmdInput] = useState('');

  const handleLedClick = useCallback(() => {
    setLedCount((n) => {
      const next = n + 1;
      // Member 2 will wire actual secret unlock here (5 clicks)
      if (next >= 5) {
        // placeholder — emit custom event for now
        window.dispatchEvent(new CustomEvent('disk404:secret-unlock'));
        return 0; // reset
      }
      return next;
    });
  }, []);

  function handleCmdKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      // Member 1 terminal handler wired later
      setCmdInput('');
    }
  }

  return (
    <div className={styles.bezel} role="main" aria-label="Disk recovery terminal">
      {/* ── Top hardware status bar ── */}
      <TopStatusBar ledActive={ledCount > 0} onLedClick={handleLedClick} />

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
      <div className={styles.screen}>
        {children}
      </div>

      {/* ── Command input row ── */}
      <div className={styles.cmdRow} role="region" aria-label="Terminal command input">
        <span className={styles.prompt} aria-hidden="true">C:\&gt;</span>
        <input
          type="text"
          className={styles.cmdInput}
          value={cmdInput}
          onChange={(e) => setCmdInput(e.target.value)}
          onKeyDown={handleCmdKey}
          aria-label="Terminal command input — type HELP for available commands"
          placeholder="TYPE A COMMAND"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <span className="cursor" aria-hidden="true" />
      </div>
    </div>
  );
}
