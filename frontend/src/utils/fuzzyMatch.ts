/**
 * Pure TypeScript utilities for fuzzy URL recovery.
 * Implements Levenshtein edit distance and a simple segment‑overlap scorer.
 */

export interface RouteInfo {
  path: string;
  dirName: string;
}

export interface FuzzyMatchResult extends RouteInfo {
  /** Confidence score between 0 and 1 (higher = better) */
  confidence: number;
}

/** Compute the Levenshtein edit distance between two strings. */
function levenshtein(a: string, b: string): number {
  const alen = a.length;
  const blen = b.length;
  const dp = new Array(alen + 1);
  for (let i = 0; i <= alen; i++) dp[i] = i;
  for (let j = 1; j <= blen; j++) {
    let prev = dp[0];
    dp[0] = j;
    const bChar = b.charAt(j - 1);
    for (let i = 1; i <= alen; i++) {
      const cur = dp[i];
      const cost = a.charAt(i - 1) === bChar ? 0 : 1;
      dp[i] = Math.min(
        dp[i] + 1, // deletion
        dp[i - 1] + 1, // insertion
        prev + cost // substitution
      );
      prev = cur;
    }
  }
  return dp[alen];
}

/** Return true if the pathname shares a strong segment with the route.
 * "Strong segment" means that any non‑empty segment of the pathname
 * exactly matches the last segment of the route path (e.g. `/deep/status`
 * vs `/status`).
 */
function hasStrongSegmentOverlap(pathname: string, routePath: string): boolean {
  const pathSegs = pathname.split('/').filter(Boolean);
  const routeSegs = routePath.split('/').filter(Boolean);
  if (pathSegs.length === 0 || routeSegs.length === 0) return false;
  const lastPathSeg = pathSegs[pathSegs.length - 1];
  const lastRouteSeg = routeSegs[routeSegs.length - 1];
  return lastPathSeg === lastRouteSeg;
}

/** Find the closest matching route according to the rules described in the
 * specification. Returns null when no route is sufficiently similar.
 */
export function fuzzyMatch(
  pathname: string,
  routes: readonly RouteInfo[]
): FuzzyMatchResult | null {
  let best: FuzzyMatchResult | null = null;
  for (const route of routes) {
    const distance = levenshtein(pathname, route.path);
    const overlap = hasStrongSegmentOverlap(pathname, route.path);
    // Accept if distance <= 3 OR there is a strong segment overlap.
    if (distance <= 3 || overlap) {
      const maxLen = Math.max(pathname.length, route.path.length);
      // Confidence: distance based (higher when distance small) –
      // we map distance 0 => 1, distance 3 => 0.7. Overlap adds a boost.
      let confidence = 1 - distance / Math.max(3, maxLen);
      if (overlap) confidence = Math.max(confidence, 0.85);
      const candidate: FuzzyMatchResult = {
        path: route.path,
        dirName: route.dirName,
        confidence,
      };
      if (
        best === null ||
        candidate.confidence > best.confidence ||
        (candidate.confidence === best.confidence && distance < levenshtein(best.path, pathname))
      ) {
        best = candidate;
      }
    }
  }
  return best;
}
