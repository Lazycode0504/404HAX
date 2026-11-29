# ARCHITECTURE.md — Insert Disk 404

## 1. Core Architectural Requirement (Non-Negotiable)

Any HTTP request to an arbitrary single-segment missing URL (e.g. `/nope`, `/archve`) or deeply nested missing URL (e.g. `/deep/missing/sector`, `/a/b/c`) **MUST return genuine `HTTP/1.1 404` or `HTTP/2 404` on direct load and reload**, while rendering the full `Insert Disk 404` recovery terminal UI.

All valid routes (`/`, `/archive`, `/status`, `/about`) and static assets (CSS, JS, fonts, favicon, manifest, Service Worker) **MUST return `HTTP 200`**.

> **Disqualification Risk:** A client-side SPA catch-all returning HTTP `200` or issuing a `302` redirect to `/404` fails Gate 1 automatically.

---

## 2. Repository Structure & Directory Responsibilities

```text
404HAX/
├── docs/                  # Master specs, design system, architecture, contracts, tasks
├── frontend/              # UI app, CRT terminal, REPAIR.EXE canvas, Guestbook, Secret Modal, i18n, Web Audio, SW
├── backend/               # HTTP 404 status enforcement, server/edge routing config, valid endpoint handlers
├── shared/                # Single-source-of-truth TypeScript interfaces, VALID_ROUTES, hook/prop contracts
├── README.md              # Project overview, documentation index, setup & verification guide
├── AGENTS.md              # Agent operating rules, containment gates, pre/post-task workflow
└── changelog.md           # Chronological engineering log read before and updated after every task
```

### How the Folders Work Together
- **`shared/`** holds pure TypeScript contracts (`SiteRoute`, `VALID_ROUTES`, component props, hook return interfaces, i18n dictionary types) so all 3 builders code against identical types from Hour 1.
- **`frontend/`** implements the visual recovery terminal, minimal landing/valid pages, `<canvas>` minigame, client state, Web Audio synthesizer, i18n dictionaries (`EN`/`HI`/`ES`), and offline Service Worker.
- **`backend/`** guarantees real server/edge HTTP `404` vs `200` status delivery (plus hosting edge config / server routing or optional API endpoints if needed, keeping offline mode self-contained).

---

## 3. Stack Options (From Master PRD — Confirm in Hour 0–3)

### Option A (Recommended — Fastest & Safest): Next.js App Router on Vercel
- Minimal App Router routes for valid pages:
  - `app/page.tsx` (`/`)
  - `app/archive/page.tsx` (`/archive`)
  - `app/status/page.tsx` (`/status`)
  - `app/about/page.tsx` (`/about`)
- Custom 404 boundary at `app/not-found.tsx` renders the `Insert Disk 404` terminal.
- **Why it fits Gate 1:** Next.js automatically returns HTTP `404` for any unmatched single-segment or deeply nested path while preserving HTTP `200` for `/`, valid routes, and static assets.

### Option B: Static Vite/HTML on Netlify or Cloudflare Pages (or Custom Node Server)
- Static Vite build outputs `/` and valid route pages plus a dedicated `404.html`.
- Server/Edge configuration:
  - Netlify `_redirects`: `/* /404.html 404` (after valid static assets/routes)
  - Cloudflare Pages: built `404.html` served with HTTP `404` for unknown routes (never `200`).
  - Or a lightweight Node/Edge server explicitly setting `res.status(404)` for unmatched routes.

*Decision Note: Confirm Option A vs Option B during the Hour 0–3 Setup & HTTP 404 Gate milestone before scaffolding `frontend/` and `backend/`.*

---

## 4. Subsystems & Runtime Flow

### 4.1 Request & Boot Lifecycle
1. Visitor navigates directly to `/deep/missing/sector` (or reloads).
2. Server/Edge responds with **HTTP `404`** and delivers the `Insert Disk 404` HTML document + bundled assets (which load with HTTP `200`).
3. Client runs `0.8s` CRT read-error diagnostic sequence (skippable / simplified under `prefers-reduced-motion`).
4. `useFuzzyRoute(currentPath)` computes Levenshtein distance against `VALID_ROUTES` and displays the nearest valid inode if within threshold.
5. `useI18n()` auto-detects `navigator.language` (`en`, `hi`, `es`, defaulting to `en`) and binds `[LANG: EN|HI|ES]`.
6. `useRetroAudio()` initializes in **muted state** (`sfxEnabled: false`), constructing `AudioContext` lazily only on user toggle.

### 4.2 Terminal & Modal State Machine (Member 1 + Member 2)
- Main terminal shell (`InsertDisk404`) manages active modal/panel state:
  - `null` (default directory & log view)
  - `'repair'` -> `<SectorRunnerGame />` (`REPAIR.EXE`)
  - `'guestbook'` -> `<GuestbookPanel />` (`GUESTBOOK.LOG`)
  - `'secret'` -> `<SecretFileModal />` (`SECTOR_00.SYS`)
  - `'recovery_log'` -> `RECOVERY_LOG.TXT` viewer
- Hidden file discovery state (`secretUnlocked: boolean`) flips true when user executes `DIR /A`, `RECOVER`, or clicks the blinking disk LED `[●]` 5 times.

### 4.3 Web Audio Synthesizer (Member 3)
- Zero external `.mp3`/`.wav` assets.
- Synthesizes via Web Audio API oscillators, noise buffers, and gain envelopes:
  - `60Hz` subtle CRT/drive ambient hum (only when `sfxEnabled === true`)
  - Floppy seek/creak click (`playClick`)
  - Diagnostic PC-speaker beep (`playBeep`)
  - Dial-up / mount handshake tone (`playDialup`)
  - `REPAIR.EXE` jump, obstacle hit, and 100% recovery win chime (`playGameSfx`)

### 4.4 Offline Service Worker Strategy (Member 3)
- Precaches:
  - `/` (minimal shell)
  - Valid routes (`/archive`, `/status`, `/about`)
  - Built CSS, JS chunks, local fonts, favicon, and offline 404 recovery document shell.
- **Important Gate 1 Precaution:** When online, navigation requests to missing URLs MUST still produce genuine HTTP `404` status on the network (e.g., network-first for document navigations, falling back to cached 404 recovery shell ONLY when offline / network fetch fails). Never intercept online missing URLs with a synthetic `200` Response!
- `useOfflineStatus()` listens to `online`/`offline` events and updates the top status bar to `DISK: LOCAL ONLY (OFFLINE)`.

### 4.5 Guestbook Storage (Member 2)
- Combines deterministic in-theme starter seed logs with user-submitted entries stored in `localStorage`.
- Sanitizes all inputs (plain-text escaping, length capped at `120` characters, whitespace validation) so no HTML/script injection is possible.

---

## 5. Verification & QA Strategy

1. **HTTP Status Gate (`curl -I`):**
   - `curl -I <url>/nope` -> `HTTP/2 404` or `HTTP/1.1 404`
   - `curl -I <url>/a/b/c` -> `HTTP/2 404` or `HTTP/1.1 404`
   - `curl -I <url>/`, `/archive`, `/status`, `/about`, assets -> `200`
2. **Browser DevTools Check:**
   - Filter Network tab by `Doc` on two invented routes -> status `404`, zero console errors.
3. **Offline Reload Check:**
   - Toggle DevTools `Offline` -> reload missing route -> recovery UI works and displays `DISK: LOCAL ONLY (OFFLINE)`.
4. **A11y & Viewport Check:**
   - Fresh tab Home button recovery, keyboard-only navigation, `360px` mobile width, `prefers-reduced-motion`, silent-by-default audio.
