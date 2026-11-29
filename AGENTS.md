# AGENTS.md — Insert Disk 404 Operating Manual

> **Project:** `Insert Disk 404` — haX.baby 404 Hackathon (Transmission #002) | **World:** `FILE 04-C: OLD COMPUTER`

This file defines mandatory workflow, architecture, design, and containment rules for every AI coding agent and human builder working in this repository.

---

## 1. Mandatory Session Workflow (Read & Update `changelog.md`)

1. **BEFORE STARTING ANY TASK:**
   - Read [`changelog.md`](./changelog.md) completely from top to bottom so you know everything already completed, decisions made, and open blockers.
   - Read the relevant specification files in `docs/`:
     - [`docs/PROJECT.md`](./docs/PROJECT.md)
     - [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)
     - [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
     - [`docs/API_CONTRACT.md`](./docs/API_CONTRACT.md)
     - [`docs/TASKS.md`](./docs/TASKS.md)
2. **DO NOT JUMP AHEAD OF USER PHASE:**
   - If the user asks only for documentation, planning, or specific tasks, complete only that scope without unrequested scaffolding or premature code generation.
3. **AFTER FINISHING ANY TASK:**
   - Append a new chronological entry to [`changelog.md`](./changelog.md) recording:
     - Timestamp (IST) & task title
     - Exact summary of changes made
     - Files created, modified, or deleted
     - Commands / verification checks actually executed and observed outcomes
     - Next pending steps / decisions
   - Update checkbox status in [`docs/TASKS.md`](./docs/TASKS.md) if sprint milestones changed.
   - Record any newly added open-source packages/fonts and AI assistance in [`docs/PROJECT.md`](./docs/PROJECT.md) (Gate 3 compliance).

---

## 2. Hard Pass/Fail Containment Gates (Never Violate)

- **Gate 1 — Real HTTP 404 Status:** Arbitrary single-segment (`/nope`, `/archve`) and nested (`/deep/missing/sector`, `/a/b/c`) missing URLs MUST return genuine `HTTP/1.1 404` or `HTTP/2 404` directly on load and reload while rendering `Insert Disk 404`.
  - **NEVER** implement a client-side SPA fallback returning `200` or a `302` redirect to `/404`.
  - **NEVER** let an offline Service Worker intercept *online* missing-route navigations with a synthetic `200` response.
- **Gate 2 — Real Routes Preserved:** `/`, `/archive`, `/status`, `/about`, CSS, JS, fonts, favicon, and Service Worker assets MUST return HTTP `200`.
- **Gate 3 — Original Sprint Work & Attribution:** Create all project code and design within the 24-hour sprint (`29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST`), credit open-source assets, and maintain an honest AI disclosure log.
- **Gate 4 — Safe & Kind:** Zero malware, trackers, pop-up traps, gory/hateful content, or unmuted auto-playing audio.

---

## 3. Art Direction, Accessibility & Anti-Slop Rules

- **Palette (`#1a1a16`, `#ffcf7b`, `#666258`, `#9dff7a`):** Strict adherence to `FILE 04-C: OLD COMPUTER` late-1980s amber-phosphor CRT diagnostic aesthetic.
- **Anti-Slop:** No purple/cyan gradients, no floating astronaut cards, no generic "Oops!" clichés.
- **Dual Input Parity:** Every terminal command (`HELP`, `DIR`, `DIR /A`, `OPEN`, `CD`, `RUN`, `CLEAR`, `RECOVER`, `LANG <code>`) MUST have an obvious clickable UI equivalent and full keyboard accessibility (`Tab`, Arrows, `Enter`, `Escape`, `[Y]`).
- **Fresh-Tab Escape:** An unmistakable **Home (`/`)** escape route must work immediately even with zero browser history.
- **Silent by Default:** Web Audio (`useRetroAudio`) MUST initialize with `sfxEnabled = false` and never auto-play sound without explicit user toggle (`[SFX: OFF/ON]`).
- **Responsive & Motion:** Zero horizontal overflow at `360px` width; `>9:1` contrast for readable text; full `prefers-reduced-motion` compliance.

---

## 4. Team Ownership & Shared Contract Discipline

- **Member 1:** Minimal routing shell (`/`, `/archive`, `/status`, `/about`, test links), HTTP `404` integration, core Amber CRT Recovery Terminal, `DIR A:\`, `RECOVERY_LOG.TXT`, `VALID_ROUTES`.
- **Member 2:** `REPAIR.EXE` (`<SectorRunnerGame />`), `GUESTBOOK.LOG` (`<GuestbookPanel />`), `SECTOR_00.SYS` (`<SecretFileModal />` via `DIR /A` / `RECOVER` / 5x `[●]` LED click).
- **Member 3:** Levenshtein matcher (`useFuzzyRoute`), Web Audio synthesizer (`useRetroAudio`), offline Service Worker (`useOfflineStatus`), 3-language i18n (`useI18n` for `EN`/`HI`/`ES`).
- **Contract Rule:** Do NOT change interfaces defined in [`docs/API_CONTRACT.md`](./docs/API_CONTRACT.md) without updating `shared/`, `docs/API_CONTRACT.md`, and `changelog.md` together.
