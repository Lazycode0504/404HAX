# TASKS.md — Insert Disk 404 (24-Hour Sprint Plan)

> **Sprint Window:** 29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST
> **Submission Window:** 30 Nov 2026, 05:17 IST -> 17:17 IST Sharp

---

## Milestone 0: Skeleton & Documentation (Current Phase)
- [x] Initialize folder skeleton (`docs/`, `frontend/`, `backend/`, `shared/`).
- [x] Author core `.md` specs (`PROJECT.md`, `DESIGN_SYSTEM.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `TASKS.md`).
- [x] Initialize `README.md`, `AGENTS.md`, and `changelog.md`.
- [x] **Decision Gate:** Confirmed **Option A — Next.js App Router** (auto-delivers real HTTP 404 via `app/not-found.tsx`).

---

## Milestone 1: Hours 0–3 — Setup & HTTP 404 Gate
- [x] Scaffold chosen stack inside `frontend/`, `backend/`, and `shared/`.
- [x] Lock `shared/` TypeScript interfaces (`routes.ts`, `contracts.ts`) and Member 1 `docs/INTEGRATION.md`.
- [x] Build ultra-minimal `/` homepage + `/archive`, `/status`, `/about` + `app/not-found.tsx` (`InsertDisk404`).
- [ ] Deploy early preview and run `curl -I` Gate 1 & Gate 2 checks:
  - [x] `/nope` returns HTTP `404` (verified locally on `next start`)
  - [x] `/a/b/c` returns HTTP `404` (verified locally on `next start`)
  - [x] `/`, `/archive`, `/status`, `/about`, `/icon.svg` return HTTP `200` (verified locally on `next start`)

---

## Milestone 2: Hours 3–10 — Parallel Core Build

### Member 1 — Routing Shell & Core CRT Recovery Terminal
- [x] Build lightweight homepage (`/`) with valid route links and broken test links (`/nope`, `/archve`, `/deep/missing/sector`).
- [x] Build lightweight `/archive`, `/status`, `/about` pages returning HTTP `200`.
- [x] Build `0.8s` CRT boot/read error sequence (respecting `prefers-reduced-motion`).
- [x] Build clickable & keyboard-navigable `DIR A:\` directory tree.
- [x] Build `RECOVERY_LOG.TXT` in-theme viewer.
- [x] Build interactive command prompt (`HELP`, `DIR`, `OPEN`, `CD`, `RUN`, `CLEAR`, plus `DIR /A`, `RECOVER`, `LANG <code>`).
- [x] Place unmistakable persistent **Home (`/`)** escape button (works with zero browser history).

### Member 2 — `REPAIR.EXE` Minigame, Guestbook & Secret Sector
- [x] Upgrade `public/` starting hub (`public/index.html`, `style.css`, `archive.html`, `status.html`, `about.html`): `min(94vw, 1140px)`, `min-height: 76vh`, double hardware bezel, `#9dff7a` valid route cards vs `#ffcf7b` 404 test cards, and `9px` italic `made by - CyberPookies` footer tag.
- [x] Build `<SectorRunnerGame />` (`REPAIR.EXE`): multi-level articulated Vector `<canvas>` runner (`Level 1` Night CRT static hazards, `Level 2` Dimmed Morning White `#cfcdd4`/`#dddcd4`/`#1d1d1a`/`#166534` + vertical/horizontal/circular moving hazards, `Level 3+` Haunted Dusk/Overdrive + wave/split-gate/phasing blocks + loop), `0% -> 100%` recovery, `GATE // HOME`, enlarged `>= 48px` actions, and 10s post-win countdown (`[PLAY AGAIN (LEVEL N+1)]`, `[STAY]`, `[RETURN HOME]`).
- [x] Build `<IntroSequence />` + `useChiptuneAudio()`: pitch-black pre-game typewriter screen (`[SKIP >>]`, `[♫ 8-BIT AUDIO: ON / OFF]`, `[INVESTIGATE SECTOR 404]`) initialized **ON by default** with first-gesture `AudioContext.resume()` unlock, eerie drone/static ambience, and haunted minor/Phrygian 8-bit soundtrack (`108–116 BPM`) + dark SFX.
- [x] Build `<BrokenMonitorBackdrop />` (theme-aware CRT fractures + cursor-reactive data field transitioning smoothly over `1.4s`), `<GuestbookPanel />` (`GUESTBOOK.LOG` square chat panel synced to Dimmed Morning White), and theme-reactive `9px` italic `made by - CyberPookies` footer on the 404 page.
- [x] Add offline Service Worker (`public/sw.js` `v2`, `/sw.js` route, `useOfflineStatus()` returning `isOnline`, caching `404` shell + `/_next/static/*` + `public/` hub without rewriting online HTTP `404` status).
- [ ] Build `<SecretFileModal />` (`SECTOR_00.SYS` — Side Quest 5): unlockable via `DIR /A`, `RECOVER`, or 5 clicks on blinking disk LED `[●]`, displaying ASCII art, secret operator message, and status badge. *(Note: Member 1 stub exists in `src/components/stubs/SecretFileModal.tsx`; dedicated Member 2 scope on this branch covers `IntroSequence`, `BrokenMonitorBackdrop`, `SectorRunnerGame`, `GuestbookPanel`, `useChiptuneAudio`, and offline SW.)*

### Member 3 — Fuzzy Recovery, Web Audio, Offline SW & i18n
- [ ] Build `useFuzzyRoute(currentPath)` (Side Quest 2): Levenshtein matcher against `VALID_ROUTES` powering `NEAREST VALID INODE: <path> — PRESS [Y] OR CLICK TO MOUNT`.
- [ ] Build `useRetroAudio()` (Side Quest 3): zero-asset Web Audio API synthesis (`60Hz` hum, floppy creak/seek click, dial-up/PC-speaker beep, game SFX), strictly muted by default (`[SFX: OFF/ON]`).
- [ ] Build Service Worker & `useOfflineStatus()` (Side Quest 4): precache app shell, CSS, JS, fonts, and 404 shell without breaking online HTTP `404` status; switch status bar to `DISK: LOCAL ONLY (OFFLINE)` when offline.
- [ ] Build `useI18n()` & translation dictionaries (Side Quest 6): complete `EN`, `HI`, `ES` JSON dictionaries, `navigator.language` auto-detect, `[LANG: EN|HI|ES]` toggle, `LANG <code>` command.

---

## Milestone 3: Hours 10–15 — Integration & Wiring
- [ ] Merge Member 1, Member 2, and Member 3 branches cleanly against `shared/` contracts.
- [ ] Wire `<SectorRunnerGame />`, `<GuestbookPanel />`, and `<SecretFileModal />` into `InsertDisk404` (`frontend/src/components/terminal/integrations.tsx`).
- [ ] Wire `useI18n()`, `useRetroAudio()`, `useOfflineStatus()`, and `useFuzzyRoute()` across terminal and modals.
- [ ] Verify dual mouse + keyboard navigation across every feature (`Tab`, Arrows, `Enter`, `Escape`, `[Y]`).

---

## Milestone 4: Hours 15–20 — Polish & Accessibility
- [x] `360px` mobile layout audit (zero horizontal overflow, usable touch controls for terminal — Member 1 scope verified).
- [x] `prefers-reduced-motion` verification across boot animation, CRT effects (Member 1 scope verified).
- [x] WCAG contrast audit (`>9:1` on primary amber `#ffcf7b` and green `#9dff7a` on `#1a1a16`).
- [ ] Offline reload test in DevTools (`Offline` mode + reload on missing route).
- [x] Zero console errors / warnings check across all routes and Member 1 modals.

---

## Milestone 5: Hours 20–24 — Live QA & Submission
- [ ] Live Terminal QA:
  - [ ] `curl -I https://your-url/this-does-not-exist` -> `HTTP/2 404` or `HTTP/1.1 404`
  - [ ] `curl -I https://your-url/a/b/c` -> `HTTP/2 404` or `HTTP/1.1 404`
- [ ] Live DevTools Network QA:
  - [ ] Filter by `Doc` on 2 invented URLs -> Status `404`, zero console errors
  - [ ] Verify `/`, `/archive`, `/status`, `/about`, CSS, JS, fonts, favicon return `200`
- [ ] Live UX & A11y QA:
  - [ ] Fresh-tab Home recovery (zero history)
  - [ ] Keyboard-only Tab/Arrows/Enter flow
  - [ ] Silent-by-default audio confirmed (`[SFX: OFF]` on load)
  - [ ] All 3 languages (`EN`, `HI`, `ES`) verified
  - [ ] Secret `SECTOR_00.SYS` verified via both command and 5x LED click
  - [ ] `REPAIR.EXE` playable to 100% win & Home redirect
  - [ ] `GUESTBOOK.LOG` persists sanitized note across reload
- [ ] Update `docs/PROJECT.md` & `README.md` with honest AI tool disclosure and open-source asset credits.
- [ ] Submit before **30 Nov 2026, 17:17 IST Sharp**.
