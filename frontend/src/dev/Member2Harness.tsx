"use client";
// src/dev/Member2Harness.tsx
// Isolated, removable local dev harness for previewing Member 2 components.
// Remove this entire file before final submission — it is NOT wired into production routes.

import { useState } from "react";
import GuestbookPanel from "@/components/GuestbookPanel";
import SecretFileModal from "@/components/SecretFileModal";
import SectorRunnerGame from "@/components/SectorRunnerGame";

// ── Stubbed t() — English fallback strings matching the production dict ──
const EN_DICT: Record<string, string> = {
  "guestbook.title": "GUESTBOOK.LOG — GUESTBOOK OF THE LOST",
  "guestbook.close": "[CLOSE]",
  "guestbook.submit": "[SIGN LOG]",
  "guestbook.callsign_label": "CALLSIGN (optional, max 12):",
  "guestbook.message_label": "MESSAGE (max 120 chars):",
  "guestbook.placeholder_msg": "Leave a note for those who wander here...",
  "guestbook.cooldown": "Cooldown:",
  "guestbook.error_empty": "MESSAGE CANNOT BE EMPTY.",
  "secret.close": "[CLOSE]",
  "secret.badge": "[BADGE UNLOCKED: SECTOR ARCHIVIST]",
  "sector_runner.recovering": "RECOVERING BOOT SECTOR:",
  "sector_runner.exit": "[EXIT]",
  "sector_runner.retry": "SECTOR COLLISION — PRESS SPACE OR TAP TO RETRY",
  "sector_runner.win": "BOOT SECTOR RESTORED. MOUNTING HOME (/) IN",
  "sector_runner.stay": "[STAY IN TERMINAL]",
  "sector_runner.autorepair": "[AUTO-REPAIR SECTOR]",
};
const t = (key: string) => EN_DICT[key] ?? key;

type Panel = "none" | "guestbook" | "secret" | "game";

export default function Member2Harness() {
  const [panel, setPanel] = useState<Panel>("none");
  const [debugLog, setDebugLog] = useState<string[]>([]);
  const [winToast, setWinToast] = useState(false);

  const log = (msg: string) =>
    setDebugLog((prev) => [
      `${new Date().toLocaleTimeString("en-IN")} — ${msg}`,
      ...prev.slice(0, 29),
    ]);

  const playClick = () => log("playClick()");
  const playSfx = (type: "jump" | "hit" | "win") => log(`playSfx('${type}')`);

  const handleWin = () => {
    log("onWin() called — simulating redirect to /");
    setWinToast(true);
    setPanel("none");
    setTimeout(() => setWinToast(false), 3000);
  };

  const closePanel = () => {
    log("onClose() called");
    setPanel("none");
  };

  return (
    <div
      style={{
        background: "#1a1a16",
        color: "#ffcf7b",
        fontFamily: "'IBM Plex Mono','JetBrains Mono',monospace",
        minHeight: "100vh",
        padding: "1.5rem",
        fontSize: "13px",
      }}
    >
      {/* Header */}
      <pre style={{ color: "#9dff7a", marginBottom: "1rem" }}>
{`╔══════════════════════════════════════════╗
║  MEMBER 2 DEV HARNESS — Insert Disk 404  ║
║  [DEV ONLY — REMOVE BEFORE SUBMISSION]   ║
╚══════════════════════════════════════════╝`}
      </pre>

      {/* Mount buttons */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        {(
          [
            ["guestbook", "Open GUESTBOOK.LOG"],
            ["secret", "Open SECTOR_00.SYS"],
            ["game", "Launch REPAIR.EXE"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => { setPanel(id); log(`Mounted <${id}>`); }}
            style={{
              border: "1px solid #666258",
              color: "#ffcf7b",
              padding: "0.3rem 0.75rem",
              background: "transparent",
              fontFamily: "inherit",
              fontSize: "inherit",
              cursor: "pointer",
            }}
          >
            [{label}]
          </button>
        ))}
      </div>

      {/* Win toast */}
      {winToast && (
        <div
          role="alert"
          style={{
            border: "1px solid #9dff7a",
            color: "#9dff7a",
            padding: "0.5rem 1rem",
            marginBottom: "1rem",
          }}
        >
          ✓ onWin() triggered — would redirect to /
        </div>
      )}

      {/* Debug log */}
      <div
        style={{
          borderTop: "1px solid #666258",
          paddingTop: "0.75rem",
          maxHeight: "8rem",
          overflowY: "auto",
        }}
      >
        <p style={{ color: "#666258", marginBottom: "0.3rem" }}>SFX / Event Log:</p>
        {debugLog.length === 0 && (
          <p style={{ color: "#666258", opacity: 0.6 }}>No events yet.</p>
        )}
        {debugLog.map((entry, i) => (
          <p key={i} style={{ color: "#666258", margin: "0.05rem 0" }}>
            {entry}
          </p>
        ))}
      </div>

      {/* Panels */}
      {panel === "guestbook" && (
        <GuestbookPanel onClose={closePanel} playClick={playClick} t={t} />
      )}
      {panel === "secret" && (
        <SecretFileModal onClose={closePanel} t={t} />
      )}
      {panel === "game" && (
        <SectorRunnerGame
          onWin={handleWin}
          onExit={closePanel}
          playSfx={playSfx}
          t={t}
        />
      )}
    </div>
  );
}
