'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const WINDOW_MS = 4000;
const TARGET_CLICKS = 5;

/**
 * Tracks rapid disk LED clicks; triggers onUnlock at 5 clicks within 4 seconds.
 * Member 2 can replace this counter logic.
 */
export function useLedClicks(onUnlock: () => void) {
  const [clickCount, setClickCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleLedClick = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setClickCount((prev) => {
      const next = prev + 1;
      if (next >= TARGET_CLICKS) {
        onUnlock();
        return 0;
      }
      timerRef.current = setTimeout(() => {
        setClickCount(0);
      }, WINDOW_MS);
      return next;
    });
  }, [onUnlock]);

  return {
    ledActive: clickCount > 0,
    clickCount,
    handleLedClick,
  };
}
