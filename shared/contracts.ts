// shared/contracts.ts
// Shared prop interfaces and hook return types consumed by all 3 members.
// DO NOT change without updating docs/API_CONTRACT.md and changelog.md.

// ---------------------------------------------------------------------------
// Member 2 component props
// ---------------------------------------------------------------------------

export type GameSfxEvent = 'jump' | 'hit' | 'win';

/** REPAIR.EXE — SectorRunnerGame */
export interface SectorRunnerProps {
  onWin: () => void;
  onExit: () => void;
  playSfx: (type: GameSfxEvent) => void;
  t: (key: string) => string;
}

/** GUESTBOOK.LOG — GuestbookPanel */
export interface GuestbookProps {
  onClose: () => void;
  playClick: () => void;
  t: (key: string) => string;
}

/** SECTOR_00.SYS — SecretFileModal */
export interface SecretFileProps {
  onClose: () => void;
  t: (key: string) => string;
}

// ---------------------------------------------------------------------------
// Member 3 hook return types
// ---------------------------------------------------------------------------

export type SupportedLang = 'en' | 'hi' | 'es';

export interface UseI18nResult {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
}

export interface UseRetroAudioResult {
  sfxEnabled: boolean;
  toggleSfx: () => void;
  playClick: () => void;
  playBeep: () => void;
  playDialup: () => void;
  playGameSfx: (event: GameSfxEvent) => void;
}

export interface UseOfflineStatusResult {
  isOnline: boolean;
}

export interface FuzzyRouteSuggestion {
  route: import('./routes').SiteRoute;
  distance: number;
}

// ---------------------------------------------------------------------------
// Guestbook entry
// ---------------------------------------------------------------------------

export interface GuestbookEntry {
  id: string;
  timestamp: string;   // "YYYY-MM-DD HH:MM"
  callsign: string;    // max 12 chars, uppercase, defaults to "ANON"
  pathLostOn?: string;
  message: string;     // max 120 chars, plain text only
  isSeed?: boolean;
}
