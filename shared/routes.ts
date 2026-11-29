// shared/routes.ts
// Single source-of-truth route registry.
// Consumed by: InsertDisk404 terminal, useFuzzyRoute, Levenshtein matcher, navigation helpers.
// DO NOT change without updating docs/API_CONTRACT.md and changelog.md.

export interface SiteRoute {
  path: string;       // e.g. "/"
  dirName: string;    // e.g. "HOME"
  labelKey: string;   // i18n key, e.g. "nav.home"
}

export const VALID_ROUTES: SiteRoute[] = [
  { path: '/',        dirName: 'HOME',    labelKey: 'nav.home' },
  { path: '/archive', dirName: 'ARCHIVE', labelKey: 'nav.archive' },
  { path: '/status',  dirName: 'STATUS',  labelKey: 'nav.status' },
  { path: '/about',   dirName: 'ABOUT',   labelKey: 'nav.about' },
];
