// Fallback route definitions used when a missing URL is accessed.
// Strictly typed without external dependencies.
export const FALLBACK_VALID_ROUTES: ReadonlyArray<{ path: string; dirName: string }> = [
  { path: '/', dirName: 'HOME' },
  { path: '/archive', dirName: 'ARCHIVE' },
  { path: '/status', dirName: 'STATUS' },
  { path: '/guestbook', dirName: 'GUESTBOOK' },
  { path: '/repair', dirName: 'REPAIR' },
] as const;
