# API_CONTRACT.md — Insert Disk 404

> Shared HTTP Routing Contracts, TypeScript Interfaces, Component Props, and Hook Signatures from PRD Section 7. All 3 builders code against these interfaces from Hour 1.

---

## 1. HTTP Route & Status Contract

| Route / Pattern | Expected HTTP Status | Purpose |
| --- | --- | --- |
| `GET /` | `200 OK` | Ultra-minimal homepage with links to valid routes and one-click broken demo links (`/nope`, `/archve`, `/deep/missing/sector`) |
| `GET /archive` | `200 OK` | Lightweight valid archive endpoint & fuzzy-match target |
| `GET /status` | `200 OK` | Lightweight valid system status endpoint & fuzzy-match target |
| `GET /about` | `200 OK` | Lightweight valid about endpoint & fuzzy-match target |
| `GET /_next/*`, `/assets/*`, CSS, JS, fonts, favicon, `sw.js` | `200 OK` | Static assets required by valid pages and the 404 terminal |
| `GET /<single-missing>` (e.g. `/nope`, `/archve`) | **`404 Not Found`** | Direct HTTP 404 rendering `Insert Disk 404` terminal |
| `GET /<nested-missing>` (e.g. `/deep/missing/sector`, `/a/b/c`) | **`404 Not Found`** | Direct HTTP 404 rendering `Insert Disk 404` terminal |

> **Contract Rule:** Missing URLs MUST NOT return `200` or redirect (`301`/`302`/`307`/`308`) to `/404`.

---

## 2. Shared Route Registry (`shared/routes` / `src/config/routes.ts`)

Owned by **Member 1**:

```ts
export interface SiteRoute {
  path: string;
  dirName: string;
  labelKey: string;
}

export const VALID_ROUTES: SiteRoute[] = [
  { path: '/', dirName: 'HOME', labelKey: 'nav.home' },
  { path: '/archive', dirName: 'ARCHIVE', labelKey: 'nav.archive' },
  { path: '/status', dirName: 'STATUS', labelKey: 'nav.status' },
  { path: '/about', dirName: 'ABOUT', labelKey: 'nav.about' }
];
```

---

## 3. Member 2 Component Contracts (Mounted by Member 1)

### 3.1 `SectorRunnerGame` (`REPAIR.EXE`)
```ts
export type GameSfxEvent = 'jump' | 'score' | 'hit' | 'win';

export interface SectorRunnerGameProps {
  onWin: () => void; // Expected wiring: () => router.push('/')
  onExit: () => void;
  playSfx: (event: GameSfxEvent) => void;
}
```
Usage in `InsertDisk404`:
```tsx
<SectorRunnerGame
  onWin={() => router.push('/')}
  onExit={closeModal}
  playSfx={playGameSfx}
/>
```
Behavior Contract:
- Duration: `~15-20s` playable 1-bit amber `<canvas>` runner to reach `100%` sector recovery.
- Win state triggers `playSfx('win')` and calls `onWin()` to navigate Home (`/`).

### 3.2 `GuestbookPanel` (`GUESTBOOK.LOG`)
```ts
export interface GuestbookEntry {
  id: string;
  timestamp: string;
  pathLostOn?: string;
  message: string;
  isSeed?: boolean;
}

export interface GuestbookPanelProps {
  onClose: () => void;
  playClick: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}
```
Usage in `InsertDisk404`:
```tsx
<GuestbookPanel onClose={closeModal} playClick={playClick} t={t} />
```
Behavior Contract:
- Maximum user note length: `120` characters.
- Input must be sanitized (plain text only, trimmed, non-empty).
- Persists to `localStorage` merged with deterministic starter seed entries.

### 3.3 `SecretFileModal` (`SECTOR_00.SYS`)
```ts
export interface SecretFileModalProps {
  onClose: () => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}
```
Usage in `InsertDisk404`:
```tsx
<SecretFileModal onClose={closeModal} t={t} />
```
Behavior Contract:
- Triggered by typing `DIR /A` or `RECOVER`, OR clicking the blinking disk LED `[●]` `5` times.
- Reveals `SECTOR_00.SYS` in the file listing and displays ASCII art, secret operator message, and status badge.

---

## 4. Member 3 Hook Contracts (Consumed by Member 1 & Member 2)

### 4.1 `useI18n()` — Side Quest 6 (`EN` | `HI` | `ES`)
```ts
export type SupportedLang = 'en' | 'hi' | 'es';

export interface UseI18nResult {
  t: (key: string, params?: Record<string, string | number>) => string;
  lang: SupportedLang;
  setLang: (lang: SupportedLang) => void;
}
```
Destructuring Contract:
```ts
const { t, lang, setLang } = useI18n();
```
- Auto-detects `navigator.language` on first load (`hi*` -> `'hi'`, `es*` -> `'es'`, fallback `'en'`).
- Synchronizes with top-bar `[LANG: EN|HI|ES]` toggle and `LANG <code>` terminal command.

### 4.2 `useRetroAudio()` — Side Quest 3 (Web Audio API)
```ts
export interface UseRetroAudioResult {
  sfxEnabled: boolean;
  toggleSfx: () => void;
  playClick: () => void;
  playBeep: () => void;
  playDialup: () => void;
  playGameSfx: (event: GameSfxEvent) => void;
}
```
Destructuring Contract:
```ts
const { sfxEnabled, toggleSfx, playClick, playBeep, playDialup, playGameSfx } = useRetroAudio();
```
- `sfxEnabled` MUST initialize as `false` (strictly silent by default).
- All `play*` helpers safely no-op when `sfxEnabled === false`.

### 4.3 `useOfflineStatus()` — Side Quest 4 (Service Worker & Connectivity)
```ts
export interface UseOfflineStatusResult {
  isOnline: boolean;
}
```
Destructuring Contract:
```ts
const { isOnline } = useOfflineStatus();
```
- Drives status bar label: `DISK: LOCAL ONLY (OFFLINE)` when `isOnline === false`.

### 4.4 `useFuzzyRoute(currentPath)` — Side Quest 2 (Levenshtein Recovery)
```ts
export interface FuzzyRouteSuggestion {
  route: SiteRoute;
  distance: number;
}

export function useFuzzyRoute(currentPath: string): FuzzyRouteSuggestion | null;
```
Destructuring / Call Contract:
```ts
const suggestion = useFuzzyRoute(currentPath);
```
- Compares `currentPath` against `VALID_ROUTES`.
- Returns nearest matching route (e.g. `/archve` -> `/archive`) for display as `NEAREST VALID INODE: /archive — PRESS [Y] OR CLICK TO MOUNT`, or `null` if no reasonable match exists.

---

## 5. Terminal Command & Dual-Input Contract

| Command | Aliases / Args | Clickable Equivalent | Behavior |
| --- | --- | --- | --- |
| `HELP` | `?` | `[HELP]` button | Lists available terminal commands & shortcuts |
| `DIR` | `LS` | `[DIR A:\]` view | Lists surviving virtual files (`RECOVERY_LOG.TXT`, `REPAIR.EXE`, `GUESTBOOK.LOG`, plus `SECTOR_00.SYS` if unlocked) |
| `DIR /A` | `RECOVER` | Click disk LED `[●]` 5x | Unhides `SECTOR_00.SYS` and opens/highlights secret sector |
| `OPEN <file>` | `CAT <file>` | Click file row | Opens `RECOVERY_LOG.TXT`, `GUESTBOOK.LOG`, or unlocked `SECTOR_00.SYS` |
| `CD <route>` | `MOUNT <route>` | Click valid route or `[Y]` banner | Navigates to `/`, `/archive`, `/status`, `/about` |
| `RUN REPAIR.EXE` | `RUN` / `REPAIR` | Click `REPAIR.EXE` | Launches `<SectorRunnerGame />` |
| `CLEAR` | `CLS` | `[CLEAR]` button | Clears terminal command output buffer |
| `LANG <code>` | `en`, `hi`, `es` | `[LANG: EN|HI|ES]` toggle | Switches UI language |
