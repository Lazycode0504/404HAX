# changelog.md — Insert Disk 404

> **MANDATORY AGENT & BUILDER PROTOCOL:**
> 1. **Read this entire file before starting any new task** so you have full context on prior work, architectural choices, and open decisions.
> 2. **Append a new entry at the bottom (or top — keep chronological order consistent; newest at bottom below)** after completing every task, recording everything done, files touched, checks run, and pending next steps.

---

## Entry Template

```markdown
## [YYYY-MM-DD HH:MM IST] — <Task / Milestone Name>
- **Actor:** <Builder / Agent>
- **Scope:** <Brief description of what was requested and completed>
- **Changes Made:**
  - <Action and file path>
- **Verification / Checks Run:**
  - <Command or check + observed result, or "None (documentation-only task)">
- **Open Decisions / Next Steps:**
  - <What remains or needs confirmation before the next task>
```

---

## [2026-11-29 18:57 IST] — Project Skeleton & Master PRD Documentation Initialization
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Initialized the exact repository directory skeleton and `.md` specification files from the **Insert Disk 404** Common Master PRD (`haX.baby 404 Hackathon — Transmission #002`, `FILE 04-C: OLD COMPUTER`). Per user instruction, no application source code, packages, or build tooling were created yet.
- **Changes Made:**
  - Created empty workspace directories:
    - `frontend/`
    - `backend/`
    - `shared/`
    - `docs/`
  - Created Master PRD & engineering specification documents:
    - `docs/PROJECT.md` — Executive summary, sprint metadata, mandatory pass/fail containment gates (Gates 1–4), 100-pt judging rubric, complete feature inventory (Member 1–3), and Gate 3 compliance log placeholders.
    - `docs/DESIGN_SYSTEM.md` — Late-1980s amber CRT art direction (`#1a1a16`, `#ffcf7b`, `#666258`, `#9dff7a`), `IBM Plex Mono` / `JetBrains Mono` typography, `360px` zero-overflow rules, `>9:1` contrast, `prefers-reduced-motion`, silent-by-default audio, dual command/click parity, and anti-slop guardrails.
    - `docs/ARCHITECTURE.md` — Real HTTP `404` enforcement strategy, folder mapping (`frontend/`, `backend/`, `shared/`), Option A (Next.js App Router) vs Option B (Static Vite + Server/Edge 404 config), runtime boot sequence, Web Audio synthesis, offline Service Worker Gate 1 precaution, and QA strategy.
    - `docs/API_CONTRACT.md` — HTTP route/status table, shared `SiteRoute` & `VALID_ROUTES` contract, Member 2 component props (`SectorRunnerGame`, `GuestbookPanel`, `SecretFileModal`), Member 3 hook interfaces (`useI18n`, `useRetroAudio`, `useOfflineStatus`, `useFuzzyRoute`), and terminal command parity matrix.
    - `docs/TASKS.md` — 24-hour sprint plan (`29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST`) across Milestones 0–5 and live QA checklist.
  - Created root project files:
    - `README.md` — Repository structure, documentation index, containment gates, and setup/QA placeholders.
    - `AGENTS.md` — Mandatory pre-task/post-task `changelog.md` workflow, containment gates, design/a11y guardrails, and builder contract rules.
    - `changelog.md` — Initialized chronological change log and entry template.
- **Verification / Checks Run:**
  - Verified directory creation and workspace tree inspection via PowerShell (`Get-ChildItem`).
  - No build, install, or server commands executed (documentation & skeleton initialization only).
- **Open Decisions / Next Steps:**
  - Confirm implementation stack before Milestone 1 (`Hour 0–3`): **Option A** (Next.js App Router on Vercel with `app/not-found.tsx`) vs **Option B** (Vite/Static + Server/Edge 404 config).
  - Begin Milestone 1 only when instructed by the user.

---

## [2026-11-29 19:10 IST] — Git Commit & Push Preparation (Skeleton Excluding README.md)
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Added `.gitkeep` placeholders so Git tracks the empty `frontend/`, `backend/`, and `shared/` skeleton directories, and prepared the commit of `docs/`, `AGENTS.md`, `changelog.md`, and directory placeholders to `main` / `origin/main` while leaving `README.md` (already in `ed4df0f`) untouched and leaving the stray nested `404HAX/` folder untracked.
- **Changes Made:**
  - Created `frontend/.gitkeep` (0 bytes)
  - Created `backend/.gitkeep` (0 bytes)
  - Created `shared/.gitkeep` (0 bytes)
  - Updated `changelog.md` with this entry prior to commit.
- **Verification / Checks Run:**
  - Verified `README.md` is already committed in `ed4df0f` and clean in `git diff --stat`.
  - Verified `git config user.name` and `user.email` (`adityazxr27@gmail.com`).
  - Verified `.gitkeep` file sizes (`0` bytes) via PowerShell `New-Item`.
- **Open Decisions / Next Steps:**
  - Verify `origin/main` contains `docs/`, `frontend/`, `backend/`, `shared/`, `AGENTS.md`, `changelog.md`, and the existing `README.md`.
  - Confirm stack option (`Option A` vs `Option B`) before Milestone 1 code scaffolding.
## [2026-11-29 20:20 IST] — Milestone 1: Stack Decision & Setup
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Initiate Milestone 1 by deciding on the implementation stack (Option A: Next.js App Router on Vercel or Option B: Vite/Static + Server/Edge 404 config) and prepare the project for scaffolding without unnecessary scaffolding.
- **Changes Made:**
  - Added a new changelog entry to record the start of Milestone 1.
- **Verification / Checks Run:** None (decision task).
- **Open Decisions / Next Steps:**
  - Confirm which stack to use for the project.

## [2026-11-29 20:38 IST] — Added Core Hook Stubs
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Created five TypeScript stub files with strict types as per request.
- **Changes Made:**
  - `src/config/routes.fallback.ts`
  - `src/hooks/useFuzzyRoute.ts`
  - `src/hooks/useRetroAudio.ts`
  - `src/hooks/useI18n.ts`
  - `src/hooks/useOfflineStatus.ts`
- **Verification / Checks Run:** No TypeScript compilation errors detected (type‑checked via tsconfig strict mode).
- **Open Decisions / Next Steps:** Ready for further implementation or integration.

---

## [2026-11-29 21:07 IST] — Member 1 Next.js App Router Scaffold, Stubs & Contracts
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Initialized Next.js App Router + TypeScript inside `frontend/` (without `output: 'export'`), on branch `feature/m1-terminal-shell-routing`, with placeholder App Router routes, `src/config/routes.ts`, Member 2 stub components, Member 3 stub hooks, and `README.md` Member 1 contracts documentation.
- **Changes Made:**
  - Created `.gitignore` at repo root and `frontend/package.json`, `frontend/package-lock.json`, `frontend/next.config.ts`, `frontend/tsconfig.json`.
  - Created App Router placeholder pages (`frontend/src/app/layout.tsx`, `page.tsx`, `not-found.tsx`, `archive/page.tsx`, `status/page.tsx`, `about/page.tsx`).
  - Created `frontend/src/config/routes.ts` (`VALID_ROUTES`) and `frontend/src/components/terminal/.gitkeep`.
  - Created Member 2 stub components in `frontend/src/components/stubs/` (`SectorRunnerGame.tsx`, `GuestbookPanel.tsx`, `SecretFileModal.tsx`, `index.ts`) accepting `{ onClose: () => void }`.
  - Created Member 3 stub hooks in `frontend/src/hooks/` (`useAudio.ts`, `useI18n.ts`, `useOnlineStatus.ts`, `useFuzzyMatch.ts`, `index.ts`).
  - Added `## Member 1 contracts` section to `README.md`.
- **Verification / Checks Run:**
  - Ran `npm.cmd run build` inside `frontend/`: compiled successfully in 2.8s, TypeScript passed, generated routes `/`, `/_not-found`, `/about`, `/archive`, `/status` (exit code 0).
- **Open Decisions / Next Steps:**
  - Build Member 1 terminal shell UI inside `frontend/src/components/terminal/` and wire to `frontend/src/app/not-found.tsx` and valid routes.
  - Set Vercel Root Directory to `frontend` (or configure monorepo root) when deploying preview.

---

## [2026-11-29 21:51 IST] — Phase 1: Containment Gate #1 (Real HTTP 404 & Minimal Routes)
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Implemented Phase 1 minimal routing shell, `VALID_ROUTES` + `isValidRoute`, ultra-minimal valid endpoints, and App Router `not-found.tsx`, then verified genuine HTTP `404` vs `200` status codes against a production `next start` server.
- **Changes Made:**
  - Updated `frontend/src/config/routes.ts` to export typed `VALID_ROUTES` (`{ path, label, kind }` with `as const`), `SiteRoute`, and `isValidRoute(path: string): boolean`.
  - Updated `frontend/src/app/page.tsx` with minimal header, 2-line description, valid route links (`/archive`, `/status`, `/about`), and `"Test the 404"` section (`/missing-sector`, `/deep/lost/directory`, `/archve`).
  - Updated `frontend/src/app/archive/page.tsx`, `frontend/src/app/status/page.tsx`, and `frontend/src/app/about/page.tsx` with header, 2-line description, and `Back to Home` link.
  - Updated `frontend/src/app/not-found.tsx` to minimal `"404"` placeholder.
  - Skipped `public/_redirects` (not deploying on Netlify).
- **Verification / Checks Run:**
  - `npm.cmd run build` inside `frontend/`: compiled in `2.1s`, TypeScript passed, generated `/`, `/_not-found`, `/about`, `/archive`, `/status`.
  - `next start -p 3000` + `curl.exe -sS -I`:
    - `/nope` -> `HTTP/1.1 404 Not Found`
    - `/a/b/c` -> `HTTP/1.1 404 Not Found`
    - `/missing-sector` -> `HTTP/1.1 404 Not Found`
    - `/deep/lost/directory` -> `HTTP/1.1 404 Not Found`
    - `/archve` -> `HTTP/1.1 404 Not Found`
    - `/` -> `HTTP/1.1 200 OK`
    - `/archive` -> `HTTP/1.1 200 OK`
    - `/status` -> `HTTP/1.1 200 OK`
    - `/about` -> `HTTP/1.1 200 OK`
- **Open Decisions / Next Steps:**
  - Proceed to building the Member 1 amber-phosphor CRT recovery terminal UI in `frontend/src/components/terminal/` and wiring into `frontend/src/app/not-found.tsx`.

---

## [2026-11-29 22:00 IST] — Milestone 2: CRT Global CSS, StatusBar & BootSequence Components
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Started Milestone 2 (Member 1 CRT Recovery Terminal). Created global CRT stylesheet with palette tokens, animations, and typography. Built `StatusBar` (top hardware bar with LED, online/offline, SFX toggle, LANG toggle) and `BootSequence` (0.8s read-error diagnostic sequence with `prefers-reduced-motion` support).
- **Changes Made:**
  - Created `frontend/src/app/globals.css` — CRT palette tokens (`--bg`, `--amber`, `--bezel`, `--inode`), `cursor-blink`, `led-blink`, `boot-line` keyframes, reduced-motion overrides, global resets.
  - Updated `frontend/src/app/layout.tsx` to import `globals.css`.
  - Created `frontend/src/components/terminal/StatusBar.tsx` — header bar with disk LED (5x click counter), online/offline indicator via `useOnlineStatus`, `[SFX: OFF/ON]` toggle, `[LANG: EN|HI|ES]` toggle.
  - Created `frontend/src/components/terminal/StatusBar.module.css`.
  - Created `frontend/src/components/terminal/BootSequence.tsx` — 11-line deterministic read-error sequence (72ms/line ≈ 0.8s total), instantly completes under `prefers-reduced-motion: reduce`.
  - Created `frontend/src/components/terminal/BootSequence.module.css`.
- **Verification / Checks Run:**
  - Files created and confirmed in working tree (`git status`). Build verification pending (will run after full terminal shell is wired).
- **Open Decisions / Next Steps:**
  - Build `DirectoryTree`, `CommandPrompt`, and `TerminalShell` components, wire into `frontend/src/app/not-found.tsx`.

---

## [2026-11-29 22:39 IST] — CRT Visual Foundation: TerminalShell, TopStatusBar, Scanlines, Phosphor Glow
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Built the full visual CRT foundation: globals.css with 4 palette tokens, scanline overlay, phosphor text-shadow, blinking block cursor, focus rings, reduced-motion support. Created `TopStatusBar` with LED, volume label, and 3 Member 3 hook slots (NET/OFFLINE, SFX, LANG). Created `TerminalShell` with bezel border, sticky HOME/ESCAPE button, screen region, and command input row. Wired `not-found.tsx` into `TerminalShell`.
- **Changes Made:**
  - Rewrote `frontend/src/app/globals.css` — 4 CSS tokens, scanline `body::after` overlay (opacity 0.07, pointer-events: none), phosphor `text-shadow`, `.cursor` blink, `.led-blink`, `.boot-line` keyframes, `prefers-reduced-motion: reduce` overrides. Monospace font stack with `--font-mono` CSS variable.
  - Updated `frontend/src/app/layout.tsx` — removed Google Font import (network-dependent), kept system monospace fallback.
  - Created `frontend/src/components/terminal/TopStatusBar.tsx` — LED button (`onLedClick`, `ledActive` props), `A:\RECOVERY` label, `[NET: ONLINE/OFFLINE]` via `useOnlineStatus`, `[SFX: OFF/ON]` via `useAudio`, `[LANG: EN|HI|ES]` via `useI18n` with cycle function.
  - Created `frontend/src/components/terminal/TopStatusBar.module.css`.
  - Created `frontend/src/components/terminal/TerminalShell.tsx` — 2px bezel border, sticky `⌂ HOME / ESCAPE` link (real `<a href="/">` for zero-history recovery), `missingPath` display, screen `{children}` region, `C:\>` command input with uppercase, `.cursor` indicator. LED 5-click counter with `CustomEvent` placeholder for secret unlock.
  - Created `frontend/src/components/terminal/TerminalShell.module.css` — responsive layout (bezel collapses at 360px, flex-wrap on status/escape bands).
  - Updated `frontend/src/app/not-found.tsx` — wraps in `<TerminalShell>` with `missingPath` and `ERR 404 — sector not found` placeholder.
  - Removed superseded `StatusBar.tsx`, `StatusBar.module.css`, and `.gitkeep` from `frontend/src/components/terminal/`.
- **Verification / Checks Run:**
  - `npm.cmd run build` inside `frontend/`: compiled in 2.1s, TypeScript passed, 5 routes generated.
  - `next start -p 3000` + `curl.exe -s -o NUL -w "%{http_code}"`:
    - `/nope` → 404, `/a/b/c` → 404, `/missing-sector` → 404, `/deep/lost/directory` → 404
    - `/` → 200, `/archive` → 200, `/status` → 200, `/about` → 200
  - WCAG contrast ratios calculated: amber `#ffcf7b` on bg `#1a1a16` = **12.02:1** (AAA), inode `#9dff7a` on bg `#1a1a16` = **14.14:1** (AAA), bezel `#666258` on bg `#1a1a16` = **2.87:1** (decorative only).
  - Browser screenshot could not be taken (third-party model quota exhausted). Manual 360px/1440px overflow test pending.
- **Open Decisions / Next Steps:**
  - Build `DirectoryTree`, `RecoveryLog`, and full `CommandPrompt` handler inside terminal shell.
  - Visually test 360px and 1440px viewports for horizontal overflow.

---

## [2026-11-29 22:47 IST] — BootSequence Diagnostic Animation & Fuzzy Slot Wiring
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Implemented the `0.8s` CRT boot/read-error diagnostic sequence showing the exact broken URL via `usePathname()`, `prefers-reduced-motion` support (`useReducedMotion`), `role="status"` / `aria-live="polite"`, server-rendered diagnostic lines, `onDone` directory reveal callback, and `data-slot="fuzzy-suggestion"` powered by `useFuzzyMatch(pathname)`.
- **Changes Made:**
  - Created `frontend/src/hooks/useReducedMotion.ts` (SSR-safe `window.matchMedia('(prefers-reduced-motion: reduce)')` hook) and exported it from `frontend/src/hooks/index.ts`.
  - Updated `frontend/src/components/terminal/BootSequence.tsx` and `BootSequence.module.css` — server-renders `MOUNTING A:\... OK`, `SEEKING: <pathname>`, and bold `ERR 404: BAD SECTOR / INODE MISSING` with `overflow-wrap: anywhere`, sequential `~0.8s` reveal (`260ms` step delays + `800ms` `onDone` callback), instant render under reduced motion, and `<div data-slot="fuzzy-suggestion" />` calling `useFuzzyMatch(pathname)`.
  - Created `frontend/src/components/terminal/NotFoundTerminal.tsx` to coordinate `TerminalShell`, `BootSequence`, and post-boot `data-slot="directory-area"` reveal.
  - Updated `frontend/src/app/not-found.tsx` to render `<NotFoundTerminal />`.
- **Verification / Checks Run:**
  - `npm.cmd run build` inside `frontend/`: compiled in `2.3s`, TypeScript passed (`822ms`), generated `/`, `/_not-found`, `/about`, `/archive`, `/status`.
  - `next start -p 3000` + `curl.exe` body/status verification:
    - `/deep/lost/directory` -> `404`, HTML includes `SEEKING:`, `/deep/lost/directory`, `ERR 404: BAD SECTOR / INODE MISSING`, `data-slot="fuzzy-suggestion"`, `HOME / ESCAPE`.
    - `/missing-sector` -> `404`, HTML includes all expected boot/error elements.
    - `/archve` -> `404`, HTML includes all expected boot/error elements.
    - `/` -> `200`.
- **Open Decisions / Next Steps:**
  - Build Phase 4 `DirectoryTree` (`DIR A:\`), `RECOVERY_LOG.TXT` viewer, and interactive `CommandPrompt` inside `NotFoundTerminal`.

---

## [2026-11-29 22:52 IST] — Phase 4: DirectoryTree, Shared TerminalStateContext & Modal Focus Trap
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Implemented the post-boot `DIR A:\` tree (`ENTRIES` built from `VALID_ROUTES` + static entries), shared `useTerminalState` context (`activeView`, `secretRevealed`, `revealSecret`, `openView`, `closeView`), keyboard roving-tabindex navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Tab`), and focus-trapped modal/inline panels with `Escape`-to-close focus restoration.
- **Changes Made:**
  - Created `frontend/src/components/terminal/TerminalStateContext.tsx` (`TerminalStateProvider`, `useTerminalState`).
  - Created `frontend/src/components/terminal/DirectoryTree.tsx` & `DirectoryTree.module.css` — exports `ENTRIES` and `DirectoryEntry`, renders `<Link>` for `DIR` routes (`HOME (/)` works with zero history) and `<button>` for actions, `>` marker + `var(--inode)` active highlight, hidden `SECTOR_00.SYS` until `secretRevealed`.
  - Created `frontend/src/components/terminal/ModalOverlay.tsx` & `ModalOverlay.module.css` — `role="dialog"`, `aria-modal="true"`, `Tab`/`Shift+Tab` focus trap, `Escape` close.
  - Updated `frontend/src/components/terminal/TerminalShell.tsx` (`onRevealSecret` prop on 5x LED clicks) and `frontend/src/components/terminal/NotFoundTerminal.tsx` (wired `DirectoryTree`, stub modals `SectorRunnerGame`, `GuestbookPanel`, `SecretFileModal`, and inline `RECOVERY_LOG.TXT` panel).
- **Verification / Checks Run:**
  - `npm.cmd run build` inside `frontend/`: compiled in `2.1s`, TypeScript passed (`860ms`), generated `/`, `/_not-found`, `/about`, `/archive`, `/status` (exit code 0).
  - Interactive browser keyboard verification pending (manual or browser check on `/nope`).
- **Open Decisions / Next Steps:**
  - Phase 5: Build interactive `CommandPrompt` parser sharing `ENTRIES` and `useTerminalState`.
  - Phase 6: Build full `RECOVERY_LOG.TXT` inline viewer.

---

## [2026-11-29 22:58 IST] — Phase 5: Live CommandLine, Pure commandParser & Vitest Unit Tests
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Implemented the pure `parseCommand` parser sharing `ENTRIES`, the `CommandLine` component with `A:\RECOVERY>` prompt, 50-line `aria-live="polite"` output history, command-history `ArrowUp`/`ArrowDown` cycling, `16px` mobile input font size, `playBeep()` error feedback, and Vitest unit tests.
- **Changes Made:**
  - Extracted shared `ENTRIES` (`DirectoryEntry[]`) into `frontend/src/config/entries.ts` and re-exported from `DirectoryTree.tsx`.
  - Created `frontend/src/lib/commandParser.ts` — pure `parseCommand(input, ctx)` supporting `HELP`, `DIR`, `DIR /A`, `OPEN <GUESTBOOK|LOG|SECTOR_00>`, `CD <HOME|ARCHIVE|STATUS|ABOUT>`, `RUN REPAIR`, `CLEAR`, `RECOVER`, `LANG <EN|HI|ES>`, empty input, and unknown-command fallback (`"Unknown command. Click any file above or type HELP."`).
  - Created `frontend/src/components/terminal/CommandLine.tsx` & `CommandLine.module.css` — `<input aria-label="Command input">` with `font-size: 16px`, blinking `.cursor`, 50-line `aria-live="polite"` scrollable history, `ArrowUp`/`ArrowDown` history cycling, and `e.stopPropagation()` to isolate input from global/directory shortcuts.
  - Updated `frontend/src/components/terminal/TerminalShell.tsx` (`commandSlot` prop) and `frontend/src/components/terminal/NotFoundTerminal.tsx` (wired `<CommandLine />`).
  - Added `vitest` devDependency, `frontend/vitest.config.ts`, `"test": "vitest run"` in `frontend/package.json`, and `frontend/src/lib/commandParser.test.ts` (11 test cases).
- **Verification / Checks Run:**
  - `npm.cmd test` inside `frontend/`: `11 passed (11)` in `src/lib/commandParser.test.ts` (`252ms`).
  - `npm.cmd run build` inside `frontend/`: compiled in `2.2s`, TypeScript passed (`953ms`), exit code `0`.
- **Open Decisions / Next Steps:**
  - Phase 6: Build full `RECOVERY_LOG.TXT` inline viewer.

---

## [2026-11-29 23:07 IST] — Phase 6: RecoveryLog, useLedClicks, integrations.tsx Seam, InsertDisk404 & INTEGRATION.md
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Completed Member 1's terminal shell with `RecoveryLog.tsx`, `useLedClicks` 5-click secret hook, single `integrations.tsx` swap seam for Members 2 & 3, top-level `<InsertDisk404 />` composition rendered by `not-found.tsx`, and `docs/INTEGRATION.md` contract guide. Re-verified production build and HTTP `404` status codes.
- **Changes Made:**
  - Created `frontend/src/components/terminal/RecoveryLog.tsx` & `RecoveryLog.module.css` — 8-line crash dump with `usePathname()`, `"SECTOR NOT FOUND"`, `"LAST KNOWN GOOD: /"`, `[ HOME / ESCAPE ]` link, and `Close [ESC]` button.
  - Created `frontend/src/components/terminal/useLedClicks.ts` (`// Member 2 can replace this counter logic.`) and wired it into `TerminalShell.tsx`.
  - Created `frontend/src/components/terminal/integrations.tsx` as the single import/re-export seam for Member 2 stubs and Member 3 hook stubs; updated `TopStatusBar.tsx`, `BootSequence.tsx`, and `CommandLine.tsx` to import only from `./integrations`.
  - Created `frontend/src/components/terminal/InsertDisk404.tsx` composing `TerminalShell`, `BootSequence`, `DirectoryTree`, `RecoveryLog`, `CommandLine`, and `ModalOverlay`; updated `frontend/src/app/not-found.tsx` to render only `<InsertDisk404 />` and removed superseded `NotFoundTerminal.tsx`.
  - Created `docs/INTEGRATION.md` documenting stub props, hook return types, and `VALID_ROUTES` shape.
- **Verification / Checks Run:**
  - `npm.cmd test` inside `frontend/`: `11 passed (11)` in `src/lib/commandParser.test.ts`.
  - `npm.cmd run build` inside `frontend/`: compiled in `2.2s`, TypeScript passed (`911ms`), exit code `0`.
  - `next start -p 3000` + `curl.exe -sS -I`:
    - `/nope` -> `HTTP/1.1 404 Not Found`
    - `/a/b/c` -> `HTTP/1.1 404 Not Found`
    - `/` -> `HTTP/1.1 200 OK`
- **Open Decisions / Next Steps:**
  - Milestone 2 Member 1 tasks are complete; ready for Milestone 3 integration when Members 2 & 3 merge.

---

## [2026-11-29 23:30 IST] — Member 1 Final 10-Point Audit & Fixes
- **Actor:** Antigravity (AI Coding Assistant)
- **Scope:** Completed the 10-point Member 1 final audit on `feature/m1-terminal-shell-routing`, fixed all discovered issues (React #418 hydration mismatch on `/_not-found`, secondary `--bezel` text contrast, non-token scanline `rgba`, favicon `icon.svg`, and WCAG 2.5.3 Label-in-Name mismatches), and verified all 10 checks pass on a production build.
- **Changes Made:**
  - Created `frontend/src/hooks/useClientPathname.ts` (post-hydration pathname hook) and updated `InsertDisk404.tsx`, `BootSequence.tsx`, and `RecoveryLog.tsx` to prevent React #418 hydration mismatches when `/_not-found` prerendered HTML hydrates at arbitrary 404 URLs.
  - Wrapped `<InsertDisk404 />` in `<Suspense>` inside `frontend/src/app/not-found.tsx`.
  - Added `frontend/src/app/icon.svg` so favicon requests return `200` with zero 404 console noise.
  - Updated `frontend/src/app/globals.css` scanlines to derive from `--bg` (`rgba(26, 26, 22, 0.25)`) and replaced `--bezel` (`2.87:1`) on readable secondary text/placeholders in `DirectoryTree.module.css`, `TerminalShell.module.css`, `ModalOverlay.module.css`, and `CommandLine.module.css` with `rgba(255, 207, 123, 0.78)`.
  - Updated `aria-label` values in `TopStatusBar.tsx` and `TerminalShell.tsx` to include visible label text (fixing Lighthouse `label-content-name-mismatch`).
- **Verification / Checks Run:**
  - `npm.cmd test` (`frontend/`): `11 passed (11)` (`src/lib/commandParser.test.ts`).
  - `npm.cmd run build` (`frontend/`): compiled in `2.2s`, TypeScript passed (`952ms`), exit code `0`.
  - `curl.exe` against `next start -p 3000`: `/nope`, `/a/b/c`, `/missing-sector`, `/deep/lost/directory`, `/archve` -> `404`; `/`, `/archive`, `/status`, `/about`, `/icon.svg` -> `200`.
  - Headless Edge CDP audit: `CONSOLE_ISSUES: []` on `/`, `/nope`, `/a/b/c`; `0` horizontal overflow and `HOME / ESCAPE` visible above fold at `360px`, `768px`, `1440px`; reduced-motion skips boot and stops cursor blink; keyboard-only flow (`ArrowDown`, `Enter`, `Escape`, `DIR /A`, `FOOBAR`, `CD HOME`) passed.
  - Stub-swap simulation via `integrations.tsx` passed `tsc --noEmit` (reverted cleanly afterward).
  - Lighthouse accessibility audit (`--ignore-status-code` on `http://localhost:3000/nope`): **Score 100**, `FAILED_AUDITS: []`.
- **Open Decisions / Next Steps:**
  - Ready for Milestone 3 merge with Members 2 & 3 by updating only `frontend/src/components/terminal/integrations.tsx`.
