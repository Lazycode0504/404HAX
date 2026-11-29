export interface SiteRoute {
  path: string;
  dirName: string;
  labelKey: string;
}

export const VALID_ROUTES: SiteRoute[] = [
  { path: '/', dirName: 'HOME', labelKey: 'nav.home' },
  { path: '/archive', dirName: 'ARCHIVE', labelKey: 'nav.archive' },
  { path: '/status', dirName: 'STATUS', labelKey: 'nav.status' },
  { path: '/about', dirName: 'ABOUT', labelKey: 'nav.about' },
];
