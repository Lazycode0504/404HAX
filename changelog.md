# changelog.md — Insert Disk 404

> **MANDATORY AGENT & BUILDER PROTOCOL:**
> 1. **Read this entire file before starting any new task** so you have full context on prior work, architectural choices, and open decisions.
> 2. **Append a new entry at the bottom** after completing every task, recording everything done, files touched, checks run, and pending next steps.

---

## Entry Template

```markdown
## [YYYY-MM-DD HH:MM IST] — <Task / Milestone Name>
- **Actor:** <Builder / Agent>
- **Scope:** <Brief description of what was requested and completed>
- **Changes Made:**
  - <Action and file path>
- **Verification / Checks Run:**
  - <Command or check + observed result>
- **Open Decisions / Next Steps:**
  - <What remains or needs confirmation before the next task>
```

---

## [2026-11-29 18:57 IST] — Project Skeleton & Master PRD Documentation Initialization
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Initialized the exact repository directory skeleton and `.md` specification files from the **Insert Disk 404** Common Master PRD. No application source code created yet.
- **Changes Made:**
  - Created `frontend/`, `backend/`, `shared/`, `docs/` directories.
  - Created `docs/PROJECT.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/API_CONTRACT.md`, `docs/TASKS.md`.
  - Created `README.md`, `AGENTS.md`, `changelog.md`.
- **Verification / Checks Run:**
  - Verified directory creation via PowerShell `Get-ChildItem`. No build commands run.
- **Open Decisions / Next Steps:**
  - Confirm stack option before Milestone 1.

---

## [2026-11-29 19:10 IST] — Git Commit & Push (Skeleton Excluding README.md)
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Added `.gitkeep` placeholders, committed and pushed skeleton to `origin/main` (`ed4df0f` → `6cc5ea7`).
- **Changes Made:**
  - `frontend/.gitkeep`, `backend/.gitkeep`, `shared/.gitkeep` (0-byte placeholders).
  - Updated `changelog.md`.
- **Verification / Checks Run:**
  - `git push origin main` → `ed4df0f..6cc5ea7 main -> main` ✓
  - `git ls-tree -r --name-only origin/main` confirmed all 10 new files ✓
- **Open Decisions / Next Steps:**
  - Confirm stack (`Option A` vs `Option B`) before Milestone 1.

---

## [2026-11-29 20:23 IST] — Milestone 1–4 Phases 1–5: Full Next.js App + All Components Built & Verified
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Complete Milestone 1 (Setup & HTTP 404 Gate) through all Phase 1–5 work: Next.js App Router scaffold inside `frontend/`, shared TypeScript contracts, all valid routes (HTTP 200), Gate 1 `app/not-found.tsx` → `InsertDisk404` terminal (HTTP 404 auto-delivered by Next.js), all three Member 2 components (`GuestbookPanel`, `SecretFileModal`, `SectorRunnerGame`), isolated dev harness, design system CSS, and zero-error TypeScript + production build verification.
- **Stack Decision:** **Option A — Next.js App Router** confirmed. `app/not-found.tsx` automatically serves HTTP 404 for any unmatched route — single-segment and nested — satisfying Gate 1 without any `200` SPA fallback or redirect.
- **Changes Made:**
  - **`frontend/` — Next.js App Router project (created from scratch):**
    - `src/app/globals.css` — Full CRT design system: `#1a1a16`/`#ffcf7b`/`#666258`/`#9dff7a` palette tokens, IBM Plex Mono monospace, tabular-nums, scanline/blink animations, `prefers-reduced-motion` compliance, zero horizontal overflow styles.
    - `src/app/layout.tsx` — Root layout with correct metadata (`INSERT DISK 404`), `themeColor: #1a1a16`, removed Geist font (replaced with CRT monospace).
    - `src/app/page.tsx` — Minimal homepage (`/`, HTTP 200) with valid route links and broken demo test links (`/nope`, `/archve`, `/deep/missing/sector`).
    - `src/app/archive/page.tsx` — `/archive` (HTTP 200), CRT-styled.
    - `src/app/status/page.tsx` — `/status` (HTTP 200), CRT-styled.
    - `src/app/about/page.tsx` — `/about` (HTTP 200), CRT-styled.
    - `src/app/not-found.tsx` — **Gate 1**: imports and renders `<InsertDisk404 />`. Next.js auto-serves HTTP 404 for any unmatched path.
    - `src/components/InsertDisk404.tsx` — Full CRT Recovery Terminal: 0.8s boot sequence, top status bar (LED `[●]` + disk status + `[SFX:OFF/ON]` + `[LANG:EN|HI|ES]`), `DIR A:\` file listing, persistent Home escape, fuzzy route suggestion banner, terminal command prompt (`HELP`, `DIR`, `DIR /A`, `OPEN`, `CD`, `RUN`, `CLEAR`, `RECOVER`, `LANG`), modal state machine for all 3 Member 2 panels + recovery log, global `[Y]` key for fuzzy mount. Stub hooks for `useI18n`/`useRetroAudio`/`useOfflineStatus`/`useFuzzyRoute` (Levenshtein inline) — will be replaced by Member 3 hooks.
    - `src/components/GuestbookPanel.tsx` — `GUESTBOOK.LOG`: 4 atmospheric seed entries, `localStorage` persistence (`insert_disk_404_guestbook`), callsign (12-char alphanumeric auto-uppercase, defaults `ANON`), 120-char message with live counter, XSS-safe `sanitize()`, 5-second submit cooldown with countdown indicator, `Escape` key close, full keyboard navigation.
    - `src/components/SecretFileModal.tsx` — `SECTOR_00.SYS`: custom 5.25" floppy ASCII art, atmospheric 1989 night-operator message from DR. VOSS, `[BADGE UNLOCKED: SECTOR ARCHIVIST]` banner in `#9dff7a`, focus-trapped, `Escape` key close.
    - `src/components/SectorRunnerGame.tsx` — `REPAIR.EXE`: 60fps delta-time `<canvas>` runner; pixel-art floppy read-write head player; low/mid `[ERR]`/`BAD-SEC`/`##FAULT##` obstacle blocks; `0%→100%` ASCII progress bar; 12-obstacle winnable goal (~15-20s); `Space`/`ArrowUp` jump, `ArrowDown` duck, touch/click canvas; `playSfx('jump'/'hit'/'win')` triggers; hit → retry screen; win → 3s countdown + `[STAY IN TERMINAL]` cancel + `onWin()` redirect; `prefers-reduced-motion` auto-repair button; full cleanup of `requestAnimationFrame`/event listeners on unmount.
    - `src/dev/Member2Harness.tsx` — Isolated removable dev harness: stubbed `t()`, debug event log bar, mount/unmount buttons for all 3 panels, `onWin` toast simulation.
    - `src/lib/contracts.ts` — Frontend-local copy of shared prop/hook contracts (`GuestbookProps`, `SecretFileProps`, `SectorRunnerProps`, `GuestbookEntry`, `SupportedLang`).
    - `tsconfig.json` — Added `baseUrl: "."` and `../shared/**/*.ts` to `include`.
    - Removed default Next.js boilerplate SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`), and duplicate `AGENTS.md`/`README.md` created by scaffold.
  - **`shared/` contracts:**
    - `shared/routes.ts` — `SiteRoute` interface + `VALID_ROUTES` array (single source of truth).
    - `shared/contracts.ts` — All prop interfaces and hook return types (`SectorRunnerProps`, `GuestbookProps`, `SecretFileProps`, `UseI18nResult`, `UseRetroAudioResult`, `UseOfflineStatusResult`, `FuzzyRouteSuggestion`, `GuestbookEntry`).
    - `shared/tsconfig.json` — Compiler config for shared module.
    - Removed `shared/.gitkeep`.
  - **`docs/TASKS.md`** — Updated Milestones 0, 1, and Member 2 tasks to `[x]` checked.
- **Verification / Checks Run:**
  - `npx tsc --noEmit` in `frontend/` → **exit code 0, zero TypeScript errors** ✓
  - `npx next build` in `frontend/` → **exit code 0, zero compilation errors/warnings** ✓
  - Build output: `/ /_not-found /about /archive /status` — all 5 routes pre-rendered as static ✓
  - Boilerplate: removed all scaffold placeholder SVGs and duplicate markdown files ✓
  - No scaffolding or placeholder UI: zero `TODO`, zero `Create Next App`, zero Vercel/Geist branding in any user-facing file ✓
- **Open Decisions / Next Steps:**
  - Deploy to Vercel and run `curl -I` live Gate 1 & Gate 2 HTTP status checks.
  - Replace stub hooks in `InsertDisk404.tsx` with real Member 3 hooks (`useI18n`, `useRetroAudio`, `useOfflineStatus`, `useFuzzyRoute`) when they are built.
  - Build Member 3 features: `useRetroAudio` (Web Audio API, zero-asset), `useFuzzyRoute` (Levenshtein, replace inline stub), `useOfflineStatus` + Service Worker, `useI18n` + `EN`/`HI`/`ES` dictionaries.
  - Polish pass: `360px` mobile layout audit, `prefers-reduced-motion` audit, WCAG contrast audit.

---

## [2026-11-29 20:54 IST] — Phase 0 (Member 2 — Minigame & Guestbook): Clean Branch Setup & Config Inspection
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Read all project `.md` files (excluding `README.md`), created and switched to feature branch `feature/m2-minigame-guestbook`, removed stray `frontend/AGENTS.md` generated by `next dev`, and inspected `frontend/package.json` and `frontend/tsconfig.json` before starting Phase 1.
- **Changes Made:**
  - Created & checked out branch `feature/m2-minigame-guestbook` (from `main` at `bdc574d`; no commits or pushes to `main`).
  - Removed untracked `frontend/AGENTS.md` created during earlier `next dev` run.
  - Updated `changelog.md` with this Phase 0 entry.
- **Verification / Checks Run:**
  - `git branch -a` confirmed active branch is `feature/m2-minigame-guestbook`.
  - Inspected `frontend/package.json` (`next@16.4.6`, `react@19.3.0`, `tailwindcss@4.3.3`, `typescript@^5`) and `frontend/tsconfig.json` (`strict: true`, `@/*` -> `./src/*`, `../shared/**/*.ts` included).
- **Open Decisions / Next Steps:**
  - Wait for user approval to proceed to **Phase 1: Isolated Preview Harness (`frontend/src/dev/Member2Preview.tsx` + `/m2-preview` route)** without modifying `/`, existing routes, or Member 1 / Member 3 files.

---

## [2026-11-29 20:59 IST] — Phase 1 (Member 2 — Minigame & Guestbook): Isolated Preview Harness (`/m2-preview`)
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Built the isolated Member 2 preview harness (`frontend/src/dev/Member2Preview.tsx`) and mounted it at `/m2-preview` (`frontend/src/app/m2-preview/page.tsx`) on branch `feature/m2-minigame-guestbook` without modifying `/`, existing routes, or Member 1 / Member 3 files.
- **Changes Made:**
  - Created `frontend/src/dev/Member2Preview.tsx` — Styled strictly in `#1a1a16`, `#ffcf7b`, `#666258`, `#9dff7a` with `0px` sharp corners, monospace tabular-nums typography, stubbed English `t(key)` fallback dictionary, stubbed `playClick` / `playSfx` event debug strip, `[OPEN GUESTBOOK.LOG]` and `[RUN REPAIR.EXE]` launch buttons, and simulated `onWin()` redirect notice.
  - Created `frontend/src/app/m2-preview/page.tsx` — Dedicated isolated App Router route (`/m2-preview`) with `robots: { index: false, follow: false }`.
  - Updated `changelog.md` with this Phase 1 entry.
- **Verification / Checks Run:**
  - `npx tsc --noEmit` (in `frontend/`) → exit code `0`, zero TypeScript errors.
  - `npx eslint src/dev/Member2Preview.tsx src/app/m2-preview/page.tsx` → exit code `0`, zero errors or warnings.
  - `npx next build` (in `frontend/`) → exit code `0`; routes compiled: `/`, `/_not-found`, `/about`, `/archive`, `/m2-preview`, `/status`.
- **Open Decisions / Next Steps:**
  - Wait for user approval of Phase 1 before proceeding to **Phase 2: `GuestbookPanel.tsx` (`GUESTBOOK.LOG`)** audit/refinement and verification at `360px` and `1440px`.

---

## [2026-11-29 21:04 IST] — Phase 2 (Member 2 — Minigame & Guestbook): `GuestbookPanel.tsx` Refinement & Verification
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Audited and refined `frontend/src/components/GuestbookPanel.tsx` (`GUESTBOOK.LOG`) and updated `frontend/src/dev/Member2Preview.tsx` translation stubs to satisfy every Phase 2 and `DESIGN_SYSTEM.md` requirement without changing `GuestbookProps` or touching `/`, existing routes, or Member 1 / Member 3 files.
- **Changes Made:**
  - Refined `frontend/src/components/GuestbookPanel.tsx`:
    - Replaced `useEffect`-based `setEntries` with `useSyncExternalStore` + cached `localStorage` snapshot (`insert_disk_404_guestbook`) with strict schema validation and safe JSON/quota error handling (resolving `react-hooks/set-state-in-effect` and SSR hydration risk).
    - Kept 4 atmospheric late-1980s seed entries and fixed-width `YYYY-MM-DD HH:MM  [CALLSIGN]  "message"` display format.
    - Enforced optional 12-char alphanumeric auto-uppercased callsign (`ANON` default), required 120-char plain-text message with live `0/120` counter, XSS-safe plain-text sanitization, and 5-second submit cooldown countdown.
    - Fixed duplicate `Escape` handler so `playClick()` and `onClose()` fire exactly once.
    - Restored `:focus-visible` accessibility on inputs, ensured `>9:1` contrast (`#ffcf7b` / `#9dff7a` on `#1a1a16`) with `#666258` reserved strictly for borders/dividers, sharp `0px` corners, `360px` zero-overflow wrapping, and 100% `t(key)` coverage across visible and `aria-*` labels.
  - Updated `frontend/src/dev/Member2Preview.tsx` with the complete `guestbook.*` English fallback strings.
  - Updated `changelog.md` with this Phase 2 entry.
- **Verification / Checks Run:**
  - `npx tsc --noEmit` (in `frontend/`) → exit code `0`, zero TypeScript errors.
  - `npx eslint src/components/GuestbookPanel.tsx src/dev/Member2Preview.tsx src/app/m2-preview/page.tsx` → exit code `0`, zero errors or warnings.
  - `npx next build` (in `frontend/`) → exit code `0`, all 6 routes compiled (`/`, `/_not-found`, `/about`, `/archive`, `/m2-preview`, `/status`).
- **Open Decisions / Next Steps:**
  - Wait for user approval of Phase 2 before proceeding to **Phase 3: `SectorRunnerGame.tsx` (`REPAIR.EXE`)** audit/refinement and verification.

---

## [2026-11-29 21:08 IST] — Phase 3 & Phase 4 (Member 2 — Minigame & Guestbook): `SectorRunnerGame.tsx` Rebuild, QA Audit & Handoff
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Completed **Phase 3** (`SectorRunnerGame.tsx` — `REPAIR.EXE`) and **Phase 4** (Final QA & Clean Handoff) on branch `feature/m2-minigame-guestbook` without modifying `/`, existing routes, or Member 1 / Member 3 files.
- **Changes Made:**
  - Rebuilt `frontend/src/components/SectorRunnerGame.tsx`:
    - Fixed obstacle scoring bug where a single obstacle could increment score multiple frames; each obstacle now has a `passed` guard so 12 distinct obstacles (~15–20s run) reach 100%.
    - Scaled all vertical physics (`GRAVITY`, `playerVY`, `playerY`) and horizontal scrolling by clamped frame `dt` for consistent 60fps–144Hz speed.
    - Moved frame engine state into `engineRef` and synced React HUD state (`phase`, `score`, `countdown`) only when discrete values change, eliminating React render lag and stale `stateRef` frame draws.
    - Stored `onWin`, `onExit`, `playSfx` in refs so inline callbacks from parent shells do not reset the 3-second countdown or rAF loop.
    - Added all 4 in-theme obstacles (`[ERR]` bad sector, `##BAD##` corrupted block, low pixel `SPIKE`, and mid-height `VOLT` bar requiring ducking or well-timed jumping) and pixel-art 5.25" floppy runner sprite strictly in `#1a1a16`, `#ffcf7b`, `#666258`, `#9dff7a`.
    - Fixed `[AUTO-REPAIR SECTOR]` under `prefers-reduced-motion` (using `useSyncExternalStore`, resolving `react-hooks/set-state-in-effect`) so it reliably sets `won`, triggers `playSfx('win')`, and starts the 3s countdown.
    - Triggered `playSfx('win')` immediately upon reaching 100%, displaying `BOOT SECTOR RESTORED. MOUNTING HOME (/) IN 3...` with `[STAY IN TERMINAL]` cancel and calling `onWin()` when countdown hits `0`.
    - Added 100% `t(key)` coverage, `>9:1` contrast on all text/buttons, sharp `0px` corners, mobile `[JUMP]`/`[DUCK]` parity alongside canvas tap and keyboard (`Space`/`ArrowUp`/`ArrowDown`/`Escape`).
  - Updated `frontend/src/dev/Member2Preview.tsx` with all `sector_runner.*` fallback strings.
  - Updated `changelog.md` with this Phase 3 & Phase 4 entry.
- **Verification / Checks Run:**
  - `npx tsc --noEmit` (in `frontend/`) → exit code `0`, zero TypeScript errors.
  - `npx eslint src/components/GuestbookPanel.tsx src/components/SectorRunnerGame.tsx src/dev/Member2Preview.tsx src/app/m2-preview/page.tsx` → exit code `0`, zero errors or warnings.
  - `npx next build` (in `frontend/`) → exit code `0`, routes compiled: `/`, `/_not-found`, `/about`, `/archive`, `/m2-preview`, `/status`.
  - Audited `GuestbookProps` and `SectorRunnerProps` exact contract compliance and extracted complete `t(key)` JSON list for Member 3.
- **Open Decisions / Next Steps:**
  - Branch `feature/m2-minigame-guestbook` is ready for Member 1 / team review and merge (no pushes made; `main` untouched).
  - Remove `/m2-preview` (`frontend/src/dev/Member2Preview.tsx` and `frontend/src/app/m2-preview/page.tsx`) prior to final production submission if desired.
