import { useMemo } from 'react';
import { FALLBACK_VALID_ROUTES } from '../config/routes.fallback';
import { fuzzyMatch, RouteInfo, FuzzyMatchResult } from '../utils/fuzzyMatch';

/**
 * Hook for fuzzy route recovery.
 * Returns the best fuzzy match for the given pathname.
 * Default routes are the fallback valid routes, but callers can provide
 * any list (e.g., Member 1's VALID_ROUTES).
 */
export function useFuzzyRoute(
  pathname: string,
  routes: readonly RouteInfo[] = FALLBACK_VALID_ROUTES
): FuzzyMatchResult | null {
  // Memoize based on pathname and routes reference.
  return useMemo(() => fuzzyMatch(pathname, routes), [pathname, routes]);
}
