'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Returns the live client pathname only after hydration completes.
 * On statically prerendered /_not-found pages, server usePathname() is
 * "/_not-found" while the client URL is e.g. "/nope", which would otherwise
 * cause React #418 hydration text mismatches.
 */
export function useClientPathname(fallback = '/...'): string {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted && pathname ? pathname : fallback;
}
