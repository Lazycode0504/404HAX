// src/lib/contracts.ts
// Frontend-local copy of shared contract types.
// Source of truth lives in /shared/contracts.ts — keep in sync.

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

export type SupportedLang = 'en' | 'hi' | 'es';

export interface UseOfflineStatusResult {
  isOnline: boolean;
}

export interface GuestbookEntry {
  id: string;
  timestamp: string;
  callsign: string;
  pathLostOn?: string;
  message: string;
  isSeed?: boolean;
}
