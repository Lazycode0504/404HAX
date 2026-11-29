export const VALID_ROUTES = [
  { path: '/', label: 'HOME', kind: 'dir' },
  { path: '/archive', label: 'ARCHIVE', kind: 'dir' },
  { path: '/status', label: 'STATUS', kind: 'dir' },
  { path: '/about', label: 'ABOUT', kind: 'dir' },
] as const;

export type SiteRoute = (typeof VALID_ROUTES)[number];

export function isValidRoute(path: string): boolean {
  const normalized = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  return VALID_ROUTES.some((route) => route.path === normalized);
}
