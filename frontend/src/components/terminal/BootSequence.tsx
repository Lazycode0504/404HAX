'use client';

import { useEffect, useRef } from 'react';
import { useClientPathname } from '@/hooks/useClientPathname';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useFuzzyMatch } from './integrations';
import styles from './BootSequence.module.css';

interface BootSequenceProps {
  /** Called when the boot sequence finishes (~0.8s, or immediately under reduced motion) */
  onDone: () => void;
}

const TOTAL_BOOT_MS = 800;

export function BootSequence({ onDone }: BootSequenceProps) {
  const pathname = useClientPathname();
  const reducedMotion = useReducedMotion();
  const fuzzySuggestion = useFuzzyMatch(pathname);
  const doneCalledRef = useRef(false);

  const lines = [
    'MOUNTING A:\\... OK',
    `SEEKING: ${pathname}`,
    'ERR 404: BAD SECTOR / INODE MISSING',
  ];

  useEffect(() => {
    if (doneCalledRef.current) return;

    if (reducedMotion) {
      doneCalledRef.current = true;
      onDone();
      return;
    }

    const timer = setTimeout(() => {
      if (!doneCalledRef.current) {
        doneCalledRef.current = true;
        onDone();
      }
    }, TOTAL_BOOT_MS);

    return () => clearTimeout(timer);
  }, [reducedMotion, onDone]);

  return (
    <div className={styles.boot}>
      {/* Server-rendered diagnostic lines with sequential ~0.8s CSS reveal */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {lines.map((line, i) => {
          const isErr = i === lines.length - 1;
          return (
            <div
              key={i}
              className={`${styles.line} ${reducedMotion ? styles.immediate : styles.animated} ${isErr ? styles.errLine : ''}`}
              style={reducedMotion ? undefined : { animationDelay: `${i * 260}ms` }}
            >
              {line}
            </div>
          );
        })}
      </div>

      {/* Member 3 fuzzy suggestion slot */}
      <div data-slot="fuzzy-suggestion" className={styles.fuzzySlot}>
        {fuzzySuggestion && (
          <p className={styles.fuzzySuggestion}>
            Did you mean <a href={fuzzySuggestion}>{fuzzySuggestion}</a>?
          </p>
        )}
      </div>
    </div>
  );
}
