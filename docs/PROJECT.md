# PROJECT.md — Insert Disk 404

> **Common Master PRD Reference** for **haX.baby 404 Hackathon (Transmission #002)**

## 1. Project Metadata

| Field | Value |
| --- | --- |
| **Project Title** | Insert Disk 404 |
| **Event** | haX.baby 404 Hackathon (Transmission #002) |
| **Sprint Window** | 29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST (24 Hours) |
| **Submission Window** | 30 Nov 2026, 05:17 IST -> 17:17 IST Sharp |
| **Selected World** | FILE 04-C: OLD COMPUTER — "Insert Disk 404" |
| **Team Structure** | 3 Builders (All 3 focused on the 404 Error Page; minimal landing page for routing only) |
| **Recommended Stack** | Next.js (App Router) on Vercel OR Vite/Static + Server/Edge 404 Config (Real HTTP 404) |

---

## 2. Executive Summary & Core Scope

The hackathon deliverable is **ONE deployed, original, interactive 404 error page** for arbitrary missing URLs. Because the main website is NOT the focus of the problem statement, the main site stays ultra-minimal: a clean homepage (`/`) and a small set of valid lightweight endpoints (`/archive`, `/status`, `/about`) strictly for routing, fuzzy-match targets, and one-click broken demo links (`/nope`, `/archve`, `/deep/missing/sector`).

**90%+ of engineering and design effort goes directly into the `Insert Disk 404` recovery terminal.**

When a visitor hits any missing single-segment (`/nope`) or nested (`/deep/missing/route`) URL:
1. The server returns a genuine HTTP `404` status directly on load and reload.
2. The page boots an authentic late-1980s amber-phosphor disk recovery screen (`0.8s` boot/read error sequence).
3. Without trapping visitors in cryptic commands, visitors can:
   - Inspect surviving files (`DIR A:\`, `RECOVERY_LOG.TXT`).
   - Receive smart URL recovery guesses via Levenshtein fuzzy matching.
   - Play a winnable `15-20s` 8-bit disk-repair minigame (`REPAIR.EXE`) that restores the boot sector and redirects home (`/`).
   - Read and sign the **Guestbook of the Lost** (`GUESTBOOK.LOG`).
   - Toggle synthesized retro audio (strictly muted by default).
   - Switch between 3 languages (`EN`, `HI`, `ES`).
   - Uncover a hidden system file (`SECTOR_00.SYS`).
   - Continue using the recovery screen offline via Service Worker precaching.

---

## 3. Mandatory Pass/Fail Containment Gates (Fail One = Not Ranked)

> **CRITICAL CONTAINMENT CHECK:** A client-side SPA catch-all returning HTTP `200` or a `302` redirect to `/404` is an **AUTOMATIC FAIL**. Every missing single-segment (`/nope`) and nested (`/a/b/c`) URL MUST return `HTTP/1.1 404` or `HTTP/2 404` directly on load and reload.

- **Gate 1 — Real HTTP 404 Status:** Arbitrary missing paths (`/nope`, `/deep/missing/route`) render the custom `Insert Disk 404` UI AND return document HTTP status `404` on direct load and reload.
- **Gate 2 — Real Routes Preserved:** Homepage (`/`), valid endpoints (`/archive`, `/status`, `/about`), CSS, JS, fonts, and favicon MUST return HTTP `200`.
- **Gate 3 — Original Sprint Work:** All code and design created during the 24-hour window; credit open-source assets and maintain an honest AI tool disclosure log.
- **Gate 4 — Safe & Kind:** No malware, trackers, pop-up traps, gory/hateful content, or unmuted auto-playing audio.

---

## 4. Judging Rubric Alignment (100 Points)

| Criterion | Weight | How Our Build Wins It |
| --- | --- | --- |
| **Weirdness & Originality (#1 Tie-Breaker)** | 30 pts | Original late-80s diagnostic disk recovery utility with an embedded 1-bit amber runner game (`REPAIR.EXE`), hidden sector secret, and authentic hardware habits — zero generic "Oops!" clichés. |
| **Helpfulness While Lost (#2 Tie-Breaker)** | 20 pts | Unmistakable Home escape route even in a fresh tab with zero history, Levenshtein fuzzy URL recovery (`Did you mean...?`), and 3-language support (`EN`/`HI`/`ES`). |
| **Craft & Code Quality** | 20 pts | Genuine HTTP `404` status on nested URLs, zero-asset Web Audio synthesis, offline Service Worker, clean TypeScript contracts, and zero console errors. |
| **Delight & Interaction** | 15 pts | Playable `15-20s` 8-bit disk-repair runner that restores the boot sector and redirects home, plus Guestbook of the Lost and clickable/typable terminal. |
| **Accessibility & Performance** | 15 pts | Full keyboard support (`Tab`, Arrows, `Enter`, shortcuts), `>9:1` WCAG contrast, `prefers-reduced-motion` support, `360px` mobile layout, silent-by-default audio. |

---

## 5. Complete Feature Inventory

| Feature | In-Theme Implementation | Owner |
| --- | --- | --- |
| **Minimal Routing Shell + Real HTTP 404** | Lightweight homepage (`/`) with valid endpoints (`/status`, `/archive`, `/about`) + broken test links (`/nope`, `/archve`, `/deep/missing/sector`) returning true HTTP `404`. | Member 1 |
| **Core Amber CRT Recovery Terminal** | `0.8s` boot/read error sequence, clickable & keyboard-navigable `DIR A:\` tree, `RECOVERY_LOG.TXT` viewer, command prompt (`HELP`, `DIR`, `OPEN`, `CD`, `RUN`, `CLEAR`), unmistakable Home button. | Member 1 |
| **2D 8-Bit Minigame (`REPAIR.EXE`)** | Chrome Dino-style 1-bit amber `<canvas>` runner. Jump over bad sectors/corrupted blocks to reach 100% recovery (`~15-20s`) -> plays win chime & redirects to Home (`/`). | Member 2 |
| **Side Quest 1: Guestbook of the Lost** | `GUESTBOOK.LOG` file in the directory where stranded visitors read and append timestamped `120`-char notes (sanitized, persisted in `localStorage` + starter seeds). | Member 2 |
| **Side Quest 5: Secret for the Curious** | Dual trigger: type `DIR /A` or `RECOVER` OR click the blinking disk LED `[●]` 5 times -> unhides `SECTOR_00.SYS` with ASCII art, secret operator message, and status badge. | Member 2 |
| **Side Quest 2: It Knows the Way Back** | Levenshtein fuzzy matcher comparing broken URL against valid routes; displays `NEAREST VALID INODE: /archive — PRESS [Y] OR CLICK TO MOUNT`. | Member 3 |
| **Side Quest 3: Sound, With a Mute** | Web Audio API synthesizer: `60Hz` ambient hum, floppy creak/seek click, dial-up/PC-speaker beep, game SFX. Strictly muted by default with visible `[SFX: OFF/ON]` toggle. | Member 3 |
| **Side Quest 4: Works Offline** | Service Worker precaching app shell, CSS, JS, fonts, and 404 page; status bar switches to `DISK: LOCAL ONLY (OFFLINE)` when network drops. | Member 3 |
| **Side Quest 6: Lost in Three Languages** | `EN`, `HI`, `ES` JSON dictionary with `navigator.language` auto-detect, top-bar toggle `[LANG: EN|HI|ES]`, and `LANG <code>` terminal command. | Member 3 |

---

## 6. Gate 3 Compliance Logs (To Maintain During Sprint)

### 6.1 Open-Source Asset & Dependency Credits
- Existing Next.js / React / TypeScript / Vitest runtime dependencies in `frontend/package.json`; Member 2 (`Insert Disk 404` 404 recovery experience) uses zero additional external npm packages, zero external audio files (100% synthesized via native browser Web Audio API), and system monospace font stacks (`IBM Plex Mono`, `JetBrains Mono`, `Courier New`, `Lucida Console`, `monospace`) for complete offline resilience.

### 6.2 AI Tool Disclosure Log
- **Antigravity (AI Coding Assistant):** Assisted with sprint scaffolding, shared TypeScript contracts, and Member 2 feature implementation across `feature/m2-vector-runner-404` (`IntroSequence`, `useChiptuneAudio`, theme-aware `BrokenMonitorBackdrop`, multi-level `SectorRunnerGame`, theme-aware square `GuestbookPanel`, `useOfflineStatus`, and `public/sw.js`), plus unit tests and HTTP verification checks.
