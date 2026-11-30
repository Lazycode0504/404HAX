<div align="center">

# INSERT DISK 404

### Cracked-CRT Recovery Terminal, Typewriter Anomaly & Multi-Level Vector Parkour 404 Engine

*Getting lost on a broken URL shouldn't feel like hitting a dead wall.*

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white)](frontend/package.json)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react&logoColor=black)](frontend/package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript&logoColor=white)](frontend/tsconfig.json)
[![HTML5 Canvas](https://img.shields.io/badge/HTML5_Canvas-60fps_Runner-FFCF7B?logo=html5&logoColor=black)](frontend/src/components/SectorRunnerGame.tsx)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Zero--Asset_8--Bit_Synth-9DFF7A?logo=webrtc&logoColor=black)](frontend/src/hooks/useChiptuneAudio.ts)
[![Offline Mode](https://img.shields.io/badge/Service_Worker-Offline_404_Shell-666258?logo=pwa&logoColor=white)](frontend/public/sw.js)
[![Vitest](https://img.shields.io/badge/Vitest-15_Tests_Passing-6E9F18?logo=vitest&logoColor=white)](frontend/vitest.config.ts)
[![Hackathon](https://img.shields.io/badge/haX.baby_404-Transmission_%23002-1A1A16?labelColor=FFCF7B)](docs/PROJECT.md)
[![Team](https://img.shields.io/badge/Team-CyberPookies-166534)](docs/PROJECT.md)
<!-- TODO: Replace URL below with your final deployed Vercel URL -->
[![Live App](https://img.shields.io/badge/Live_App-Deploy_on_Vercel-10B981?logo=vercel&logoColor=white)](#run-it-yourself)

**haX.baby 404 Hackathon (Transmission #002)** · *FILE 04-C: Old Computer ("Insert Disk 404")*

<br />

<!-- TODO: Capture a screenshot of the 404 workspace and save it at docs/assets/hero-404.png -->
<img src="docs/assets/hero-404.png" alt="Insert Disk 404 Cracked-CRT Vector Runner and Guestbook Interface" width="100%" />

<br />

<!-- TODO: Update both links below with your final deployed Vercel domain before submission -->
### Live Working App: `https://your-deployment.vercel.app/` · Direct 404 Demo Route: `https://your-deployment.vercel.app/deep/missing/sector`

</div>

---

> [!IMPORTANT]
> **Real HTTP 404 Containment Compliance:** Arbitrary single-segment missing URLs (such as `/nope`, `/archve`, `/missing-sector`) and deeply nested missing URLs (such as `/deep/missing/sector` or `/deep/lost/directory`) return a genuine **`HTTP 404 Not Found`** status directly on initial load and reload via Next.js App Router [`not-found.tsx`](frontend/src/app/not-found.tsx) (`output: 'export'` is intentionally omitted — never an HTTP `200` SPA catch-all or a `302` redirect). Valid endpoints (`/`, `/archive`, `/status`, `/about`) and static/chunk assets return **`HTTP 200 OK`**, and [`sw.js`](frontend/public/sw.js) never intercepts online `404` responses.

---

## What is Insert Disk 404?

**Insert Disk 404** transforms every broken link inside a late-1980s `FILE 04-C: OLD COMPUTER` workspace from a flat error screen into a playable multi-layer disk-recovery artifact. Instead of hitting an empty dead end, lost visitors experience:

1. **Commanding CRT System Hub (`/`, `/archive`, `/status`, `/about`)**: Double-bezel amber/green terminal hub contrasting valid `HTTP 200` system routes against `HTTP 404` corrupted sectors ready to trigger the error experience.
2. **Pitch-Black Registry Typewriter Anomaly**: Full-viewport `#000000` warning readout with synthesized keystroke clicks, eerie low-frequency drone ambience, `[SKIP >>]`, and `[INVESTIGATE SECTOR 404]`.
3. **Three-Layer Recovery Workspace**: Fractured CRT glass SVG backdrop (`Layer 0`) + cursor-repelling hex/binary particle field (`Layer 1`) + side-by-side **60fps Vector-inspired parkour runner** & square **`GUESTBOOK.LOG`** survivor panel (`Layer 2`).
4. **Offline Survival & Zero-Asset Audio**: A dark Phrygian/minor 8-bit Web Audio synthesizer and Gate-1-compliant Service Worker keep the complete 404 game, audio engine, and `localStorage` guestbook running even when the network drops.

---

## Feature Suite

### 1. Upgraded Double-Bezel Starting Hub (`/` & Valid Endpoints)
- **Commanding Hardware Window**: Centered `.screen` frame (`min(94vw, 1140px)`, `min-height: 76vh`, double-line `#666258` hardware bezel, subtle CRT scanlines, and soft vignette) implemented natively via [`HubShell.tsx`](frontend/src/components/HubShell.tsx) across App Router pages [`/`](frontend/src/app/page.tsx), [`/archive`](frontend/src/app/archive/page.tsx), [`/status`](frontend/src/app/status/page.tsx), and [`/about`](frontend/src/app/about/page.tsx).
- **Clear Route Separation**: `#9dff7a` green cards (`>>`, `3px 3px 0` hard shadows) surface live `200 OK` routes alongside `#ffcf7b` amber cards linking to real `404` probes (`/missing-sector`, `/deep/lost/directory`, `/archve`, plus hidden links `/sector-13`, `/v2.0-beta`, `/void`, `/system/restricted/admin`).
- **Static Server Mirror**: Matching zero-dependency static HTML/CSS hub files live in [`public/`](public/) alongside [`server.js`](server.js) for standalone Node hosting.

### 2. Pitch-Black Registry Intro Screen (`IntroSequence.tsx`)
- **Verbatim Anomaly Warning**: Displays `"The requested destination does not exist within the known records. However, an unidentified presence has been detected beneath this entry. The Registry advises against further investigation. Curiosity, as always, remains at your own discretion."` character-by-character over `#000000`.
- **Keyboard & Motion Accessibility**: Respects `prefers-reduced-motion` (revealing the full text immediately without flicker), traps focus cleanly with `inert` on the underlying workspace, and supports immediate skip via **`[SKIP >>]`** (`Escape` / `Enter`) or **`[INVESTIGATE SECTOR 404]`** after the post-type pause.
- **Instant Audio Control**: Includes an enlarged **`[♫ 8-BIT AUDIO: ON / OFF]`** button on frame 1 so visitors can mute or unmute the eerie drone and mechanical keystroke clicks at any time.

### 3. Three-Layer Broken Monitor Backdrop & Reactive Code Field (`BrokenMonitorBackdrop.tsx`)
- **Layer 0 (`z-index: 0`, `pointer-events: none`)**: Fine corner-impact SVG hairline cracks, glass specular glints, edge dead-pixel clusters, vignette, and CRT scanlines blended cleanly without blocking clicks.
- **Layer 1 (`z-index: 1`, `<canvas>`)**: 50 drifting monospace tokens (`010010`, `ERR_404`, `0x89F0`, `BAD_SECT`, `NULL_PTR`, random hex) tracking `mousemove` / `touchmove` within a `128px` radius—physically repelling particles, scrambling glyphs, and shifting accent colors smoothly over `1.4s` across theme transitions.

### 4. Multi-Level Vector Parkour Runner (`SectorRunnerGame.tsx`)
- **Articulated Parkour Silhouette**: 60fps HTML5 `<canvas>` runner with head, leaning torso, pumping arms, multi-joint sprinting legs, airborne vault tuck, and low slide posture over a scrolling parallax skyline.
- **Strict Controls & Input Isolation**: **`W`** / **`ArrowUp`** jumps (`S` / **`ArrowDown`** leans down / slides and fast-falls mid-air), automatically ignoring key events while typing in `<input>`/`<textarea>`, paired with two `48px` mobile touch buttons (`[ ▲ JUMP ]` & `[ ▼ LEAN DOWN ]`) and a reduced-motion **`[AUTO-REPAIR & GO HOME]`** control.
- **Progressive Level Tiers & Smooth `1.4s` Theme Shifts**:
  - **Level 1 — Night Amber CRT**: `#1a1a16` background, `#ffcf7b` runner/track, `#666258` bezel, `#9dff7a` extraction gate with randomized static hurdles, overhead beams, vault blocks, and combo sequences (`13` obstacles).
  - **Level 2 — Dimmed Overcast Morning White**: Clicking **`[PLAY AGAIN (LEVEL 2)]`** smoothly shifts every layer (`1.4s`) into low-glare `#cfcdd4` / `#dddcd4` surfaces with `#1d1d1a` charcoal runner/ink, `#b45309` amber, and `#166534` forest emerald gate—introducing oscillating **vertical drones**, **horizontal surge barriers**, and **circular orbiting hazards** with dotted orbit guides (`14` obstacles).
  - **Level 3+ — Haunted Dusk / Overdrive Loop**: Shifts into `#0e1318` slate/amber dusk (`#ff8c42` hazards) with **diagonal wave movers**, **stacked split gates**, and **pulsing phasing blocks** (`SOLID` vs wireframe `PHSE`) mixed with Level 1–2 hazards and capped speed progression (`15` obstacles).
- **Final Extraction Gate & 10-Second Countdown**: Clearing a sector scrolls in the glowing `GATE // HOME` archway; physically running through it plays the resolution chime and launches a **10-second redirect timer** (`LEVEL [N] CLEARED — SECTOR RESTORED`, `REDIRECTING TO HOMEPAGE IN 10s...`) with enlarged `>= 48px` buttons: **`[PLAY AGAIN (LEVEL N+1)]`**, **`[STAY]`**, and **`[RETURN HOME]`**.

### 5. Dark Eerie 8-Bit Audio Synthesizer (`useChiptuneAudio.ts`)
- **Zero External Assets**: 100% Web Audio API synthesis (`AudioContext`), working reliably offline with zero `.mp3` or `.wav` files.
- **Audio ON by Default with Clean Gesture Unlock**: Initializes `audioEnabled` to `true` (honoring any explicit saved `"off"` preference in `localStorage` under `insert_disk_404_audio_pref`) and resumes seamlessly via a one-time `pointerdown` / `keydown` unlock listener when browser autoplay policies suspend the initial context.
- **Haunted Soundtrack & Retro SFX**: Plays detuned hollow square melodies over deep triangle bass ostinatos in minor/Phrygian mode (`108 BPM` Night CRT, `112 BPM` Dim Morning White, `116 BPM` Haunted Dusk) plus filtered static glitch ticks, intro drone (`startIntroAmbience`), `playTypeTick`, `playJump`, `playSlide`, `playHit`, `playWin`, and `playClick`.

### 6. Side-by-Side Square `GUESTBOOK.LOG` Panel (`GuestbookPanel.tsx`)
- **Square Companion Layout**: Mounted permanently beside the game pane (`aspect-ratio: 1 / 1` on viewports `>= 960px`, responsive vertical stack at `360px`) with smooth `1.4s` theme synchronization across Night CRT, Dimmed Morning White, and Haunted Dusk.
- **Motion, Persistence & Safety**: Pulsing live signal dot (`● LIVE SIGNAL // GUESTBOOK.LOG`), `180ms` message enter animation with accent sweep, blinking `█` prompt cursor, 4 pre-seeded lost-traveler entries persisted in `localStorage` (`insert_disk_404_guestbook`), alphanumeric callsign clamping (`12` chars, default `ANON`), `120`-char message cap with live counter, plain-text XSS sanitization, and `5`-second submit cooldown.

### 7. Offline Service Worker & Live Network Telemetry (`sw.js`, `useOfflineStatus.ts`)
- **Gate-1-Safe Precache Strategy**: [`frontend/public/sw.js`](frontend/public/sw.js) (`CACHE_NAME = "insert-disk-404-v2"`) precaches `/`, `/archive`, `/status`, `/about`, `/style.css`, `/icon.svg`, `/__offline_404_shell__`, and extracted `/_next/static/*` CSS/JS bundles, plus caches runtime static chunks via `CACHE_ASSETS` `postMessage`.
- **Strict Network-First Navigations**: Online missing-route navigations always hit the server and preserve true HTTP `404` status; only failed offline fetches fall back to cached pages or `/__offline_404_shell__`.
- **Live Status Badge**: `useOfflineStatus` tracks `navigator.onLine` + `online`/`offline` events to toggle **`[NET: ONLINE]`** and **`[DISK: OFFLINE MODE]`** in the top bar.

### 8. Modular Terminal Shell, Levenshtein Matcher & i18n Utilities
- **Complete Team Building Blocks Included**: Repository also includes Member 1's interactive DOS recovery shell (`frontend/src/components/terminal/*`, pure [`commandParser.ts`](frontend/src/lib/commandParser.ts) with 11 Vitest specs covering `HELP`, `DIR`, `DIR /A`, `OPEN`, `CD`, `RUN`, `CLEAR`, `RECOVER`, `LANG`) and Member 3's Levenshtein matcher ([`fuzzyMatch.ts`](frontend/src/utils/fuzzyMatch.ts)), 3-language dictionary ([`translations.json`](frontend/src/i18n/translations.json) for `EN`/`HI`/`ES` + [`useI18n.ts`](frontend/src/hooks/useI18n.ts)), [`useRetroAudio.ts`](frontend/src/hooks/useRetroAudio.ts), and status badges (`frontend/src/components/m3/*`).

---

## Theme Progression & Multi-Level Comparison

| Level | Active Theme | Palette Tokens | Obstacle Mechanics | Audio Tempo & Mood | Footer Signature Color |
|---|---|---|---|---|---|
| **Starting Hub (`/`)** | Night Amber CRT | `#0f0f0c` / `#1a1a16` bg, `#ffcf7b` amber, `#9dff7a` valid routes | Valid `200` cards + `404` test links | Silent static hub | `#a88a54` (dim amber italic `9px`) |
| **Level 1 (Tier 1)** | Night Amber CRT | `#1a1a16` bg, `#ffcf7b` runner, `#666258` bezel, `#9dff7a` gate | Low hurdles, overhead beams, wide vaults, combo lows | `108 BPM` A-Phrygian haunted chip motif | `#a88a54` (`made by - CyberPookies`) |
| **Level 2 (Tier 2)** | Dimmed Morning White | `#cfcdd4` backdrop, `#dddcd4` surface, `#1d1d1a` ink, `#b45309` amber, `#166534` gate | Vertical drones, horizontal surge barriers, circular orbit hazards | `112 BPM` misty overcast Phrygian dread | `#4a4842` (muted charcoal italic) |
| **Level 3+ (Tier 3 Loop)** | Haunted Dusk / Overdrive | `#0e1318` slate bg, `#ffcf7b` text, `#ff8c42` hazards, `#9dff7a` gate | Diagonal waves, stacked split gates, pulsing phasing blocks + Level 1–2 mix | `116 BPM` urgent dungeon tritone ostinato | `#95a5b8` (cool dusk slate italic) |

---

## System Architecture & User Flow

```mermaid
flowchart TD
    subgraph Client ["Next.js Client Workspace (App Router)"]
        Hub["Starting Hub (/)\nHubShell — app/page.tsx\nValid Routes (200) & Test Sectors (404)"]
        Intro["Pre-Game Anomaly (z-index: 50)\nIntroSequence.tsx\nTypewriter Warning + [SKIP >>] + [8-BIT AUDIO]"]
        Layers["3-Layer Cracked CRT Stage\nLayer 0: BrokenMonitorBackdrop SVG\nLayer 1: Reactive Code Field Canvas\nLayer 2: Top Bar + CyberPookies Footer"]
        Game["Vector Parkour Runner\nSectorRunnerGame.tsx (W/↑, S/↓)\nLv1 Static -> Lv2 Dim White -> Lv3+ Dusk\nGATE // HOME -> 10s Countdown"]
        Guest["Square Companion Chat\nGuestbookPanel.tsx\n4 Seeds + localStorage + Input Isolation"]
        Audio["Web Audio Engine\nuseChiptuneAudio.ts\nZero-Asset Dark Synth & Intro Drone"]
    end

    subgraph RoutingSW ["HTTP Status Delivery & Offline Cache"]
        AppRouter["Next.js 16 Server / Vercel\n/ /archive /status /about -> HTTP 200\n/<missing> -> app/not-found.tsx (HTTP 404)"]
        SW["Service Worker (frontend/public/sw.js)\nOnline: Network Pass-Through (Preserves 404)\nOffline: Cached Routes & __offline_404_shell__"]
    end

    Hub -->|"Broken link click /missing-sector"| AppRouter
    AppRouter -->|"HTTP 404 Document"| Intro
    Intro -->|"[SKIP >>] or [INVESTIGATE]"| Layers
    Layers --> Game
    Layers --> Guest
    Audio --> Intro
    Audio --> Game
    Audio --> Guest
    Game -->|"Play Again (Level N+1)"| Layers
    Game -->|"Return Home / 10s Timer"| Hub
    AppRouter <-->|"Static Chunks & Offline Fallback"| SW
```

```mermaid
flowchart LR
    Start(["Visitor opens /"]) --> Home["Enlarged CRT Hub (HTTP 200)"]
    Home -->|"Click valid route (/archive, /status, /about)"| Valid["Subpage View (HTTP 200)"]
    Home -->|"Click broken link (/missing-sector, /archve)"| Err["Server returns genuine HTTP 404"]
    Err --> Intro["#000000 Registry Typewriter Intro"]
    Intro -->|"Audio ON default / Toggle / [SKIP >>]"| Lv1["Level 1: Night CRT (60fps Runner + Guestbook)"]
    Lv1 -->|"Enter GATE // HOME"| Win1["10s Redirect Countdown Overlay"]
    Win1 -->|"[PLAY AGAIN (LEVEL 2)]"| Lv2["1.4s Shift -> Dimmed Morning White + Moving Obstacles"]
    Lv2 -->|"[PLAY AGAIN (LEVEL 3)]"| Lv3["Haunted Dusk + Split Gates / Phasing / Wave Movers"]
    Win1 -->|"[STAY]"| Sign["Sign Square GUESTBOOK.LOG (Offline Safe)"]
    Win1 -->|"[RETURN HOME]"| Home
```

---

## Technology Stack

| Layer | Technology | Version / Notes | Role in Project |
|---|---|---|---|
| **Framework** | Next.js (App Router) | `^16.4.6` (`frontend/package.json`) | Native static/dynamic SSR routing (`/`, `/archive`, `/status`, `/about`) and automatic HTTP `404` boundary via `app/not-found.tsx` |
| **UI Runtime** | React & React DOM | `^19.3.1` (`frontend/package.json`) | Interactive client workspace, `useSyncExternalStore` offline & `localStorage` bindings, CSS Modules |
| **Type Safety** | TypeScript | `^7.0.2` (`frontend/package.json`) | Strict `tsc --noEmit` types aligned across `shared/contracts.ts`, `frontend/src/lib/contracts.ts`, and components |
| **Graphics & Physics** | HTML5 `<canvas>` + Inline SVG | Native Browser APIs | 60fps articulated Vector silhouette physics, delta-time collision checks, fractured CRT glass overlay, cursor-reactive code field |
| **Audio Synthesis** | Web Audio API | Zero External Audio Files | Oscillators (`square`, `triangle`, `sawtooth`, `sine`), `BiquadFilterNode`, noise buffers, look-ahead chiptune scheduler, and gesture-unlock handler |
| **Offline Persistence** | Service Worker + `localStorage` | [`frontend/public/sw.js`](frontend/public/sw.js) | Gate-1-safe offline caching (`insert-disk-404-v2`), network status hooks, and XSS-sanitized `insert_disk_404_guestbook` persistence |
| **Testing** | Vitest | `^5.1.2` (`frontend/package.json`) | Automated unit test suite covering command parsing (`11` specs) and multi-level theme/string contracts (`4` specs) |
| **Standalone Fallback** | Node.js HTTP Server | [`server.js`](server.js) + [`public/`](public/) | Zero-dependency HTTP `200`/`404` static server option serving static hub pages and assets |

---

## Run It Yourself

### Prerequisites
- Node.js `>= 18.x` (verified with Node `v24.20.0`)
- Modern browser (Chrome / Edge / Firefox) with Web Audio API & Service Worker support

### 1. Run the Next.js Application (`frontend/`)

```bash
# Move into the Next.js app directory
cd frontend

# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev
```

Or run the **production build** (recommended when testing Service Worker offline reloads):

```bash
cd frontend
npx tsc --noEmit
npm test
npm run build
npm run start
```

Available scripts inside [`frontend/package.json`](frontend/package.json):
- `npm run dev` — starts `next dev`
- `npm run build` — runs production `next build` (outputs static pages + `/_not-found` boundary)
- `npm run start` — starts production `next start` on port `3000`
- `npm run test` — runs `vitest run` (`15` tests across `2` test files)

### 2. Verify Gate 1 & Gate 2 HTTP Status Codes Locally

With `npm run start` running on `http://localhost:3000`:

```bash
curl -I http://localhost:3000/                  # Expect HTTP/1.1 200 OK
curl -I http://localhost:3000/archive           # Expect HTTP/1.1 200 OK
curl -I http://localhost:3000/status            # Expect HTTP/1.1 200 OK
curl -I http://localhost:3000/about             # Expect HTTP/1.1 200 OK
curl -I http://localhost:3000/sw.js             # Expect HTTP/1.1 200 OK
curl -I http://localhost:3000/nope              # Expect HTTP/1.1 404 Not Found
curl -I http://localhost:3000/deep/missing/sector # Expect HTTP/1.1 404 Not Found
```

### 3. Alternative Standalone Static Node Server

```bash
node server.js
```

### 4. Vercel Deployment Configuration
- Root framework configuration lives in [`frontend/vercel.json`](frontend/vercel.json) (`"framework": "nextjs"`).
- In **Vercel Project Settings → General → Root Directory**, set **`frontend`** so Vercel builds `frontend/src/app/page.tsx` at `/` (`HTTP 200`) and routes all unmatched URLs through `frontend/src/app/not-found.tsx` (`HTTP 404`).

---

## Project Structure

```text
404HAX/
├── docs/
│   ├── PROJECT.md                    # Master PRD, containment gates, compliance logs
│   ├── DESIGN_SYSTEM.md              # FILE 04-C palette tokens & typography rules
│   ├── ARCHITECTURE.md               # Real HTTP 404 delivery & subsystem design
│   ├── API_CONTRACT.md               # Route registry & shared TypeScript interfaces
│   ├── INTEGRATION.md                # Single-seam component/hook integration guide
│   └── TASKS.md                      # 24-hour hackathon sprint milestones
├── frontend/
│   ├── public/                       # Self-contained Next.js static assets (style.css, sw.js, icon.svg, terminal.js)
│   ├── src/
│   │   ├── app/                      # page.tsx (/), archive/, status/, about/, not-found.tsx, layout.tsx
│   │   ├── components/
│   │   │   ├── HubShell.tsx          # Enlarged double-bezel CRT starting hub (200 routes vs 404 triggers)
│   │   │   ├── IntroSequence.tsx     # #000000 Registry typewriter intro + skip + audio toggle
│   │   │   ├── BrokenMonitorBackdrop.tsx # Layer 0 cracked CRT glass + Layer 1 reactive particle canvas
│   │   │   ├── SectorRunnerGame.tsx  # 60fps multi-level Vector parkour runner + GATE // HOME + 10s win overlay
│   │   │   ├── GuestbookPanel.tsx    # Side-by-side square GUESTBOOK.LOG panel (localStorage + XSS safe)
│   │   │   ├── Vector404Page.tsx     # Main 404 orchestrator + CyberPookies footer signature
│   │   │   ├── terminal/             # Interactive DOS recovery shell modules
│   │   │   └── m3/                   # Fuzzy banner, language selector & connectivity badges
│   │   ├── hooks/                    # useChiptuneAudio, useOfflineStatus, useI18n, useFuzzyRoute, useRetroAudio, useReducedMotion
│   │   └── lib/                      # m2Themes, m2Strings, commandParser, shared contracts & Vitest suites
│   ├── package.json                  # Next.js 16 + React 19 + TypeScript 7 + Vitest 5
│   └── vercel.json                   # Vercel Next.js preset marker
├── public/                           # Mirror static pages & sw.js for standalone Node server.js
├── shared/                           # Canonical shared contracts & route definitions
├── backend/                          # Backend directory placeholder
├── server.js                         # Optional zero-dependency static HTTP server
├── AGENTS.md                         # Engineering containment & workflow rules
└── README.md                         # Repository documentation
```

---

## Mandatory Hackathon Containment & Safety Gates

| Gate | Requirement | Implementation in This Repository |
|---|---|---|
| **Gate 1 — Genuine HTTP 404** | Every single-segment & nested missing route returns real HTTP `404` on load/reload | Served via [`frontend/src/app/not-found.tsx`](frontend/src/app/not-found.tsx) without `output: 'export'`; [`sw.js`](frontend/public/sw.js) passes through online `404` responses unchanged |
| **Gate 2 — Valid Routes Preserved** | `/`, `/archive`, `/status`, `/about`, styles, scripts, icons & SW return HTTP `200` | Explicit static App Router `page.tsx` routes + [`frontend/public/`](frontend/public/) assets |
| **Gate 3 — Sprint Attribution** | Original 24h sprint work with transparent tooling & asset attribution | Zero external audio/font runtime dependencies; open-source stack & AI log recorded in [`docs/PROJECT.md`](docs/PROJECT.md) |
| **Gate 4 — Accessible & Safe** | Plain-text sanitization, `>7:1` contrast themes, keyboard isolation, `prefers-reduced-motion`, mobile `360px` | Input escaping in [`GuestbookPanel.tsx`](frontend/src/components/GuestbookPanel.tsx), text-field key isolation, high-contrast Dimmed Morning White palette (`#cfcdd4`/`#1d1d1a`), responsive split grid |

---

## Team CyberPookies

| Builder | Handle / Commit Author | Primary Scope |
|---|---|---|
| **Kartik Singh** | [@Lazycode0504](https://github.com/Lazycode0504) | Next.js App Router shell (`/`, `/archive`, `/status`, `/about`, `not-found.tsx`), real HTTP `404` gate delivery, DOS recovery terminal modules (`terminal/`), pure command parser & tests |
| **Aditya** | `adityazxr27@gmail.com` | Enlarged CRT hub (`HubShell`), black Registry intro (`IntroSequence`), 3-layer cracked CRT backdrop (`BrokenMonitorBackdrop`), multi-level Vector parkour runner (`SectorRunnerGame`), dark eerie 8-bit Web Audio engine (`useChiptuneAudio`), square `GUESTBOOK.LOG`, offline SW `v2`, and `CyberPookies` theme integration |
| **Harshvardhan** | `harshvardhan195` | Levenshtein fuzzy route matcher (`fuzzyMatch.ts`, `useFuzzyRoute`), 3-language dictionary (`EN`/`HI`/`ES`, `useI18n`), retro audio/offline connectivity hooks & `m3/` UI components |

---

## Further Documentation

| Document | Purpose |
|---|---|
| [Master PRD (`docs/PROJECT.md`)](docs/PROJECT.md) | Hackathon overview, 100-point rubric alignment, open-source credits, and AI disclosure log |
| [Design System (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md) | `FILE 04-C` amber-CRT tokens, layout discipline, contrast rules, and accessibility standards |
| [Architecture (`docs/ARCHITECTURE.md`)](docs/ARCHITECTURE.md) | Real HTTP `404` routing mechanics, audio synthesis design, and Service Worker caching lifecycle |
| [API & Type Contracts (`docs/API_CONTRACT.md`)](docs/API_CONTRACT.md) | Route table, `SectorRunnerProps`, `GuestbookProps`, hook signatures, and dual-input command table |
| [Integration Seam (`docs/INTEGRATION.md`)](docs/INTEGRATION.md) | Integration map for connecting terminal commands, stubs, and hooks |
| [Sprint Plan (`docs/TASKS.md`)](docs/TASKS.md) | 24-hour milestone checklist (`29 Nov 2026, 17:17 IST -> 30 Nov 2026, 17:17 IST`) |

---

<div align="center">
<sub>made by - CyberPookies · haX.baby 404 Hackathon (Transmission #002) · FILE 04-C: OLD COMPUTER</sub>
</div>
