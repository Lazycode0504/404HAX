# INTEGRATION.md — Member 1 Integration Contracts

> Single reference for Members 2 and 3 to match Member 1's shell, routes, and stub contracts.

---

## 1. Single Swap Point (`frontend/src/components/terminal/integrations.tsx`)

All teammate components and hooks are imported **only** inside:
`frontend/src/components/terminal/integrations.tsx`

When Member 2 or Member 3 pushes real implementations, update only the re-export paths in `integrations.tsx`.

---

## 2. Member 2 Component Contracts

### `SectorRunnerGame` (`REPAIR.EXE`)
- **Stub path:** `frontend/src/components/stubs/SectorRunnerGame.tsx`
- **Current Props:**
  ```ts
  export interface SectorRunnerGameProps {
    onClose: () => void;
  }
  ```
- **Expected Callbacks:**
  - `onClose()` — called when the user exits or completes recovery to close the modal overlay and restore focus to the triggering terminal control.

### `GuestbookPanel` (`GUESTBOOK.LOG`)
- **Stub path:** `frontend/src/components/stubs/GuestbookPanel.tsx`
- **Current Props:**
  ```ts
  export interface GuestbookPanelProps {
    onClose: () => void;
  }
  ```
- **Expected Callbacks:**
  - `onClose()` — closes the modal overlay and restores focus.

### `SecretFileModal` (`SECTOR_00.SYS`)
- **Stub path:** `frontend/src/components/stubs/SecretFileModal.tsx`
- **Current Props:**
  ```ts
  export interface SecretFileModalProps {
    onClose: () => void;
  }
  ```
- **Expected Callbacks:**
  - `onClose()` — closes the modal overlay and restores focus.
- **Triggering:** Unlocked via `DIR /A` command or 5 rapid disk LED clicks (`useLedClicks` in `frontend/src/components/terminal/useLedClicks.ts`, which Member 2 can replace).

---

## 3. Member 3 Hook Contracts

### `useAudio()`
- **Stub path:** `frontend/src/hooks/useAudio.ts`
- **Return Type:**
  ```ts
  export interface UseAudioResult {
    playBeep: () => void;
    sfxOn: boolean;
    toggleSfx: () => void;
  }
  ```
- **Notes:** `sfxOn` must default to `false` (silent by default). `playBeep()` is called on invalid/unknown terminal commands.

### `useI18n()`
- **Stub path:** `frontend/src/hooks/useI18n.ts`
- **Return Type:**
  ```ts
  export type LangCode = 'EN' | 'HI' | 'ES';

  export interface UseI18nResult {
    lang: LangCode;
    setLang: (l: LangCode) => void;
    t: (key: string) => string;
  }
  ```
- **Notes:** Bound to `[LANG: EN|HI|ES]` in `TopStatusBar` and `LANG <EN|HI|ES>` in `CommandLine`.

### `useOnlineStatus()`
- **Stub path:** `frontend/src/hooks/useOnlineStatus.ts`
- **Return Type:** `boolean` (`true` when online, `false` when offline).
- **Notes:** Drives `[NET: ONLINE]` / `[NET: OFFLINE]` in `TopStatusBar`.

### `useFuzzyMatch(path: string)`
- **Stub path:** `frontend/src/hooks/useFuzzyMatch.ts`
- **Signature & Return Type:**
  ```ts
  export function useFuzzyMatch(path: string): string | null;
  ```
- **Notes:** Called in `BootSequence` with `usePathname()`. Returns the closest valid route path (e.g. `'/archive'` for `'/archve'`) or `null`.

---

## 4. `VALID_ROUTES` Shape (`frontend/src/config/routes.ts`)

```ts
export const VALID_ROUTES = [
  { path: '/', label: 'HOME', kind: 'dir' },
  { path: '/archive', label: 'ARCHIVE', kind: 'dir' },
  { path: '/status', label: 'STATUS', kind: 'dir' },
  { path: '/about', label: 'ABOUT', kind: 'dir' },
] as const;

export type SiteRoute = (typeof VALID_ROUTES)[number];

export function isValidRoute(path: string): boolean;
```

- `DirectoryTree` (`frontend/src/components/terminal/DirectoryTree.tsx`) and `parseCommand` (`frontend/src/lib/commandParser.ts`) both derive directory entries from `ENTRIES` in `frontend/src/config/entries.ts`, which maps directly from `VALID_ROUTES`.
