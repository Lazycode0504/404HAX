'use client';

import { useEffect, useState } from 'react';

/**
 * SSR-safe hook that returns `true` when `prefers-reduced-motion: reduce` is active.
 * On the server (or first render) it defaults to `false` so animations begin,
 * then immediately corrects on mount if the preference is set.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);

    function onChange(e: MediaQueryListEvent) {
      setReduced(e.matches);
    }

    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
