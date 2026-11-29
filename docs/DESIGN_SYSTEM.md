# DESIGN_SYSTEM.md — FILE 04-C: OLD COMPUTER ("Insert Disk 404")

## 1. Art Direction & Era Commitment

- **World:** `FILE 04-C: OLD COMPUTER — "Insert Disk 404"`
- **Aesthetic Commitment:** Late-1980s Amber-Phosphor Diagnostic Disk Utility (MS-DOS / BIOS recovery aesthetic).
- **UI Hardware Habits:**
  - Fixed-width file tables (`DIR A:\`)
  - Sector readouts & inode status lines
  - Chunky block cursor (`█`)
  - Hardware status toggles (`[SFX: OFF/ON]`, `[LANG: EN|HI|ES]`, blinking disk LED `[●]`, online/offline disk status)
  - Crisp `0.8s` boot/read error diagnostic sequence on initial load

---

## 2. Official Palette Tokens

| Token Name | Hex | Usage |
| --- | --- | --- |
| **CRT Charcoal Background** | `#1a1a16` | Primary screen canvas, terminal backdrop, modal surface |
| **Amber Phosphor Primary Text** | `#ffcf7b` | Primary text, directory listings, prompts, headers, 1-bit runner foreground |
| **Bezel Ridge & Secondary Borders** | `#666258` | Hardware bezel frames, table dividers, subtle separators, inactive borders |
| **Readable Inode / Active Valid Path Accent** | `#9dff7a` | Valid route suggestions, mounted paths, active status indicators, recovery success feedback |

### Contrast & WCAG Guardrails
- Target **`>9:1` WCAG contrast** for primary readable content (`#ffcf7b` on `#1a1a16` and `#9dff7a` on `#1a1a16`).
- Reserve `#666258` for borders, bezel ridges, and non-essential dividers — never rely on `#666258` alone for critical body copy or interactive instructions.
- Focus outlines (`:focus-visible`) must remain unmistakable and high-contrast (`#9dff7a` or `#ffcf7b` ring/block highlight).

---

## 3. Typography

- **Primary Typeface:** Fixed-width monospace — `IBM Plex Mono` or `JetBrains Mono` (with safe monospace fallback stack).
- **Offline Requirement:** Font files must be self-hosted or precached by the Service Worker so typography renders consistently when offline.
- **Numeric Formatting:** Enforce `font-variant-numeric: tabular-nums` on all file sizes, sector numbers, memory offsets, scores, and timestamps.
- **Responsive Wrapping:** Long arbitrary paths (e.g., `/deep/missing/sector/that/keeps/going`) must wrap cleanly (`overflow-wrap: anywhere` / `break-word`) with **zero horizontal overflow on `360px` viewports**.

---

## 4. Layout & Core UI Surfaces

### 4.1 Top Hardware Status Bar
- Displays utility identity (`INSERT DISK 404` / `DRIVE A:`), blinking disk activity LED `[●]` (clickable 5x Easter-egg trigger), disk connectivity status (`ONLINE` vs `DISK: LOCAL ONLY (OFFLINE)`), `[SFX: OFF/ON]` toggle, and `[LANG: EN|HI|ES]` selector.
- Must stack or wrap gracefully down to `360px` mobile width without clipping controls.

### 4.2 Boot / Read Error Sequence (`0.8s`)
- Short deterministic diagnostic sequence showing sector check / read failure for the requested missing path, then revealing the interactive terminal and escape routes.
- Must immediately settle or simplify under `prefers-reduced-motion: reduce`.

### 4.3 Unmistakable Home Escape & Fuzzy Recovery Banner
- Persistent, unmistakable **Home (`/`)** escape control visible immediately without scrolling or typing — guarantees recovery even in a fresh browser tab with zero history.
- When Levenshtein matching finds a close valid route, display a prominent high-contrast inode banner:
  - Example: `NEAREST VALID INODE: /archive — PRESS [Y] OR CLICK TO MOUNT`

### 4.4 `DIR A:\` Directory Tree & Command Prompt
- Clickable AND keyboard-navigable (`Tab`, `ArrowUp`/`ArrowDown`, `Enter`) directory listing:
  - `RECOVERY_LOG.TXT` (diagnostic log viewer)
  - `REPAIR.EXE` (launches 8-bit disk-repair runner minigame)
  - `GUESTBOOK.LOG` (opens Guestbook of the Lost panel)
  - `SECTOR_00.SYS` (hidden until unlocked via `DIR /A`, `RECOVER`, or 5x LED `[●]` clicks)
  - Valid navigable mount points (`/`, `/archive`, `/status`, `/about`)
- Command prompt supports: `HELP`, `DIR`, `DIR /A`, `OPEN <target>`, `CD <target>`, `RUN <target>`, `CLEAR`, `RECOVER`, `LANG <en|hi|es>`.

### 4.5 Embedded Panels / Modals
- **`REPAIR.EXE` (`SectorRunnerGame`):** 1-bit amber `<canvas>` runner styled after Chrome Dino. Displays recovery percentage (`0% -> 100%` over `~15-20s`), obstacle sectors, jump controls (`Space`/`ArrowUp`/tap/click), `EXIT` button, and win chime + redirect to `/` at `100%`.
- **`GUESTBOOK.LOG` (`GuestbookPanel`):** Pre-seeded lost-visitor entries + sanitized `120`-character input with live character counter and timestamp preview.
- **`SECTOR_00.SYS` (`SecretFileModal`):** Authentic ASCII art banner, secret operator message, and unlocked status badge.

---

## 5. Accessibility, Motion & Audio Rules

- **Full Keyboard Parity:** Every mouse action works via keyboard (`Tab`, Arrow keys, `Enter`, `Escape` to close modals, `[Y]` to mount suggested inode).
- **Dual Command Parity:** Every typed terminal command has a visible clickable equivalent in the UI.
- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - Disable CRT scanline flicker, phosphor jitter, and decorative shake effects.
  - Bypass or instantly render the `0.8s` boot animation.
  - Keep `REPAIR.EXE` playable without flashing or disorienting effects.
- **Audio Restraint:**
  - Strictly muted by default (`sfxEnabled = false`).
  - No auto-playing sound on load. Audio initializes only after the user explicitly enables `[SFX: ON]`.

---

## 6. Anti-Slop Guardrails

- **NO** purple/cyan gradients or modern SaaS glassmorphism cards.
- **NO** floating astronaut illustrations, cute mascots, or generic `"Oops! Something went wrong"` copy.
- **NO** cryptic terminal traps requiring undocumented commands to navigate home or discover core features.
- **NO** horizontal scrollbars at `360px` viewport width.
