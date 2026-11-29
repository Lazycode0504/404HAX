'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { ENTRIES, type DirectoryEntry, type EntryKind } from '@/config/entries';
import { useTerminalState } from './TerminalStateContext';
import styles from './DirectoryTree.module.css';

export { ENTRIES, type DirectoryEntry, type EntryKind };

export function DirectoryTree() {
  const { secretRevealed, openView } = useTerminalState();
  const visibleEntries = ENTRIES.filter((entry) => !entry.hidden || secretRevealed);
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRefs = useRef<Array<HTMLElement | null>>([]);

  const safeIndex = activeIndex < visibleEntries.length ? activeIndex : 0;

  function moveFocus(nextIndex: number) {
    setActiveIndex(nextIndex);
    rowRefs.current[nextIndex]?.focus();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLElement>, index: number) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus((index + 1) % visibleEntries.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus((index - 1 + visibleEntries.length) % visibleEntries.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(visibleEntries.length - 1);
    }
  }

  return (
    <section className={styles.section} aria-label="Drive A directory listing">
      <div className={styles.header}>
        <span>DIRECTORY OF A:\</span>
        <span className={styles.hint}>ARROWS: MOVE · ENTER: OPEN · TAB: CONTROLS</span>
      </div>

      <ul className={styles.list} role="list">
        {visibleEntries.map((entry, idx) => {
          const isActive = idx === safeIndex;
          const labelText = entry.path
            ? `[${entry.kind}] ${entry.name} (${entry.path})`
            : `[${entry.kind}] ${entry.name}`;
          const rowClass = `${styles.row} ${isActive ? styles.activeRow : ''}`;

          return (
            <li key={entry.id} className={styles.item}>
              {entry.path ? (
                <Link
                  href={entry.path}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  tabIndex={isActive ? 0 : -1}
                  className={rowClass}
                  onFocus={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                >
                  <span className={styles.marker} aria-hidden="true">
                    {isActive ? '>' : ' '}
                  </span>
                  <span className={styles.label}>{labelText}</span>
                  <span className={styles.cmd}>{entry.command}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  tabIndex={isActive ? 0 : -1}
                  className={rowClass}
                  onFocus={() => setActiveIndex(idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onClick={(e) => {
                    if (entry.view) {
                      openView(entry.view, e.currentTarget);
                    }
                  }}
                >
                  <span className={styles.marker} aria-hidden="true">
                    {isActive ? '>' : ' '}
                  </span>
                  <span className={styles.label}>{labelText}</span>
                  <span className={styles.cmd}>{entry.command}</span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
