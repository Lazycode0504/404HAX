# Insert Disk 404

> **haX.baby 404 Hackathon (Transmission #002)** — **FILE 04-C: OLD COMPUTER**

An interactive late-1980s amber-phosphor disk recovery terminal served with a genuine HTTP `404` status on arbitrary single-segment and nested missing URLs.

> **Current Status:** Repository skeleton and Master PRD documentation initialized. Application implementation has not started yet.

---

## Repository Structure

```text
404HAX/
├── docs/
│   ├── PROJECT.md          # Master PRD overview, gates, judging rubric, feature inventory
│   ├── DESIGN_SYSTEM.md    # FILE 04-C palette tokens, CRT typography, UX & anti-slop rules
│   ├── ARCHITECTURE.md     # HTTP 404 delivery architecture, stack options, offline/audio design
│   ├── API_CONTRACT.md     # HTTP status contracts & shared TypeScript interfaces/props/hooks
│   └── TASKS.md            # 24-hour sprint breakdown across Member 1, Member 2, Member 3
├── frontend/               # UI shell, CRT terminal, REPAIR.EXE minigame, modals, i18n, audio, SW
├── backend/                # HTTP 404 status enforcement, server/edge routing, valid endpoint config
├── shared/                 # Shared TypeScript route registry & integration contracts
├── README.md               # Repository overview & quick links
├── AGENTS.md               # AI agent instructions, containment gates & changelog discipline
└── changelog.md            # Chronological log read before and updated after every task
```

---

## Documentation Index

- **[Project Overview & PRD](./docs/PROJECT.md)** — Scope, mandatory pass/fail containment gates, 100-pt judging rubric, feature ownership, and compliance logs.
- **[Design System](./docs/DESIGN_SYSTEM.md)** — `#1a1a16` CRT charcoal, `#ffcf7b` amber phosphor, `#666258` bezel ridge, `#9dff7a` valid inode accent, monospace typography, `360px` responsiveness, and `prefers-reduced-motion` rules.
- **[Architecture](./docs/ARCHITECTURE.md)** — Real HTTP `404` serving options (Next.js App Router vs Vite/Static + Server/Edge 404 config), offline Service Worker strategy, and Web Audio synthesis.
- **[API & TypeScript Contracts](./docs/API_CONTRACT.md)** — Route status table, `VALID_ROUTES`, Member 2 component props (`SectorRunnerGame`, `GuestbookPanel`, `SecretFileModal`), Member 3 hooks (`useI18n`, `useRetroAudio`, `useOfflineStatus`, `useFuzzyRoute`), and terminal command parity.
- **[Sprint Tasks & QA Checklist](./docs/TASKS.md)** — Hour-by-hour execution plan (`29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST`) and live verification checklist.
- **[Agent Guide](./AGENTS.md)** — Rules every AI agent and contributor must follow before and after every task.
- **[Changelog](./changelog.md)** — Running log of all changes; **read before starting any task**.

---

## Non-Negotiable Containment Gates

1. **Gate 1 — Real HTTP 404 Status:** Any missing single-segment (`/nope`) or nested (`/deep/missing/route`) URL MUST return `HTTP/1.1 404` or `HTTP/2 404` directly on load and reload (no HTTP `200` SPA catch-all, no `302` redirect to `/404`).
2. **Gate 2 — Real Routes Preserved:** `/`, `/archive`, `/status`, `/about`, CSS, JS, fonts, and favicon MUST return HTTP `200`.
3. **Gate 3 — Original Sprint Work:** All code/design built inside the 24-hour sprint window with open-source credits and honest AI tool disclosure.
4. **Gate 4 — Safe & Kind:** No malware, trackers, pop-up traps, gory/hateful content, or unmuted auto-playing audio.

---

## Setup & Verification (To Be Populated During Milestone 1)

- **Stack Selection:** Pending confirmation between Next.js App Router (`app/not-found.tsx`) and Vite/Static + Server/Edge `404` configuration.
- **Live HTTP Gate Check:**
  ```bash
  curl -I https://your-url/this-does-not-exist
  curl -I https://your-url/a/b/c
  ```
  Both MUST return `HTTP/2 404` or `HTTP/1.1 404`.

---

## Member 1 contracts

Member 1 owns the Next.js App Router shell (`frontend/src/app/`), `frontend/src/config/routes.ts`, terminal UI (`frontend/src/components/terminal/`), and genuine HTTP `404` delivery via `frontend/src/app/not-found.tsx` (without `output: 'export'`). Until Member 2 and Member 3 merge their implementations, Member 1 compiles against the local stubs below:

### Stub Components (`frontend/src/components/stubs/`)
| Symbol | Owner | Stub Path | Stub Props | Replacement Plan |
| --- | --- | --- | --- | --- |
| `SectorRunnerGame` | Member 2 | `frontend/src/components/stubs/SectorRunnerGame.tsx` | `{ onClose: () => void }` | Replace stub file (or re-export from Member 2's component module) and wire `onWin` / `playSfx` when integrating `REPAIR.EXE`. |
| `GuestbookPanel` | Member 2 | `frontend/src/components/stubs/GuestbookPanel.tsx` | `{ onClose: () => void }` | Replace stub with Member 2's `localStorage`-backed `GUESTBOOK.LOG` component (optionally passing `playClick` / `t`). |
| `SecretFileModal` | Member 2 | `frontend/src/components/stubs/SecretFileModal.tsx` | `{ onClose: () => void }` | Replace stub with Member 2's `SECTOR_00.SYS` modal (triggered by `DIR /A`, `RECOVER`, or 5x LED clicks). |

### Stub Hooks (`frontend/src/hooks/`)
| Hook | Owner | Stub Path | Stub Signature | Replacement Plan |
| --- | --- | --- | --- | --- |
| `useAudio` | Member 3 | `frontend/src/hooks/useAudio.ts` | `() => { playBeep(): void; sfxOn: boolean; toggleSfx(): void }` | Swap implementation inside `frontend/src/hooks/useAudio.ts` with Member 3's Web Audio synthesizer keeping `playBeep`, `sfxOn`, and `toggleSfx` intact. |
| `useI18n` | Member 3 | `frontend/src/hooks/useI18n.ts` | `() => { lang: 'EN' \| 'HI' \| 'ES'; setLang(l): void; t(key: string): string }` | Swap implementation inside `frontend/src/hooks/useI18n.ts` with Member 3's `EN`/`HI`/`ES` dictionary lookup and `navigator.language` detection. |
| `useOnlineStatus` | Member 3 | `frontend/src/hooks/useOnlineStatus.ts` | `() => boolean` | Enhance `frontend/src/hooks/useOnlineStatus.ts` with Service Worker registration/status while preserving the `boolean` return value. |
| `useFuzzyMatch` | Member 3 | `frontend/src/hooks/useFuzzyMatch.ts` | `(path: string) => string \| null` | Replace `return null` in `frontend/src/hooks/useFuzzyMatch.ts` with Member 3's Levenshtein matcher against `VALID_ROUTES` (`frontend/src/config/routes.ts`). |

