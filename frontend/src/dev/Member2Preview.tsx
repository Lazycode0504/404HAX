"use client";
// frontend/src/dev/Member2Preview.tsx
// Isolated preview harness for Member 2 components (GuestbookPanel & SectorRunnerGame).
// Mounted strictly at /m2-preview — does not modify /, existing routes, or Member 1/3 files.

import { useCallback, useEffect, useRef, useState } from "react";
import GuestbookPanel from "@/components/GuestbookPanel";
import SectorRunnerGame from "@/components/SectorRunnerGame";

const EN_FALLBACK_DICT: Record<string, string> = {
  "preview.header": "MEMBER 2 PREVIEW HARNESS // FILE 04-C",
  "preview.subtitle": "ISOLATED COMPONENT TESTBENCH (GUESTBOOK.LOG + REPAIR.EXE)",
  "preview.open_guestbook": "[OPEN GUESTBOOK.LOG]",
  "preview.run_repair": "[RUN REPAIR.EXE]",
  "preview.win_notice": "[OK] onWin() CALLBACK TRIGGERED — SIMULATED REDIRECT TO /",
  "preview.dismiss": "[DISMISS]",
  "preview.debug_title": "EVENT / AUDIO DEBUG STRIP",
  "preview.debug_empty": "NO EVENTS RECORDED YET. TRIGGER A COMPONENT OR ACTION.",
  "preview.clear_log": "[CLEAR LOG]",
  "guestbook.title": "GUESTBOOK.LOG — GUESTBOOK OF THE LOST",
  "guestbook.close": "[CLOSE]",
  "guestbook.close_aria": "Close guestbook log",
  "guestbook.entries_aria": "Guestbook log entries",
  "guestbook.submit": "[SIGN LOG]",
  "guestbook.submit_aria": "Sign the guestbook",
  "guestbook.callsign_label": "CALLSIGN (optional, max 12):",
  "guestbook.callsign_placeholder": "ANON",
  "guestbook.callsign_aria": "Callsign, optional, up to 12 alphanumeric characters",
  "guestbook.message_label": "MESSAGE (max 120 chars):",
  "guestbook.message_aria": "Guestbook message, required, maximum 120 characters",
  "guestbook.placeholder_msg": "Leave a note for those who wander here...",
  "guestbook.cooldown": "COOLDOWN:",
  "guestbook.error_empty": "MESSAGE CANNOT BE EMPTY.",
  "guestbook.esc_hint": "[ESC TO CLOSE]",
  "game.jump": "SPACE / UP TO JUMP  |  DOWN TO DUCK  |  ESC TO EXIT",
  "sector_runner.title": "A:\\> RUN REPAIR.EXE",
  "sector_runner.recovering": "RECOVERING BOOT SECTOR:",
  "sector_runner.progress_aria": "Boot sector recovery progress",
  "sector_runner.canvas_aria": "Disk repair runner canvas. Tap or press Space or ArrowUp to jump, ArrowDown to duck.",
  "sector_runner.exit": "[EXIT]",
  "sector_runner.exit_aria": "Exit REPAIR.EXE",
  "sector_runner.start_prompt": "PRESS SPACE OR TAP TRACK TO START DISK RECOVERY",
  "sector_runner.start_btn": "[START]",
  "sector_runner.retry": "SECTOR COLLISION — PRESS SPACE OR TAP TO RETRY",
  "sector_runner.retry_btn": "[RETRY]",
  "sector_runner.win": "BOOT SECTOR RESTORED. MOUNTING HOME (/) IN",
  "sector_runner.stay": "[STAY IN TERMINAL]",
  "sector_runner.stay_aria": "Stay in terminal instead of mounting Home",
  "sector_runner.restored_stay": "[OK] BOOT SECTOR RESTORED. REDIRECT CANCELLED.",
  "sector_runner.autorepair": "[AUTO-REPAIR SECTOR]",
  "sector_runner.autorepair_aria": "Auto-repair boot sector without fast canvas motion",
  "sector_runner.jump_btn": "[JUMP]",
  "sector_runner.duck_btn": "[DUCK]",
};

function t(key: string): string {
  return EN_FALLBACK_DICT[key] ?? key;
}

type ActiveComponent = "none" | "guestbook" | "repair";

function formatEventTime(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export default function Member2Preview() {
  const [active, setActive] = useState<ActiveComponent>("none");
  const [events, setEvents] = useState<string[]>([]);
  const [winTriggered, setWinTriggered] = useState(false);
  const winTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushLog = useCallback((entry: string) => {
    setEvents((prev) => [`${formatEventTime()}  ${entry}`, ...prev.slice(0, 24)]);
  }, []);

  useEffect(() => {
    return () => {
      if (winTimerRef.current) {
        clearTimeout(winTimerRef.current);
      }
    };
  }, []);

  const playClick = useCallback(() => {
    pushLog("playClick()");
  }, [pushLog]);

  const playSfx = useCallback(
    (type: "jump" | "hit" | "win") => {
      pushLog(`playSfx('${type}')`);
    },
    [pushLog]
  );

  const handleClose = useCallback(() => {
    pushLog("onClose() / onExit() -> unmounted active modal");
    setActive("none");
  }, [pushLog]);

  const handleWin = useCallback(() => {
    pushLog("onWin() -> simulated redirect to /");
    setActive("none");
    setWinTriggered(true);
    if (winTimerRef.current) {
      clearTimeout(winTimerRef.current);
    }
    winTimerRef.current = setTimeout(() => {
      setWinTriggered(false);
      winTimerRef.current = null;
    }, 6000);
  }, [pushLog]);

  return (
    <main
      style={{
        backgroundColor: "#1a1a16",
        color: "#ffcf7b",
        fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
        fontVariantNumeric: "tabular-nums",
        minHeight: "100vh",
        width: "100%",
        padding: "1rem",
        boxSizing: "border-box",
        overflowX: "hidden",
      }}
    >
      <div style={{ maxWidth: "72ch", margin: "0 auto" }}>
        {/* Header Frame */}
        <header
          style={{
            border: "1px solid #666258",
            borderRadius: 0,
            padding: "0.85rem 1rem",
            marginBottom: "1.25rem",
          }}
        >
          <p style={{ margin: 0, color: "#9dff7a", fontWeight: 700, overflowWrap: "anywhere" }}>
            {t("preview.header")}
          </p>
          <p style={{ margin: "0.35rem 0 0", color: "#ffcf7b", fontSize: "0.875rem", overflowWrap: "anywhere" }}>
            {t("preview.subtitle")}
          </p>
        </header>

        {/* Component Launch Controls */}
        <section
          aria-label="Member 2 component launch controls"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            marginBottom: "1.25rem",
          }}
        >
          <button
            type="button"
            onClick={() => {
              playClick();
              pushLog("Mounted <GuestbookPanel />");
              setActive("guestbook");
            }}
            style={BUTTON_STYLE}
          >
            {t("preview.open_guestbook")}
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              pushLog("Mounted <SectorRunnerGame />");
              setActive("repair");
            }}
            style={BUTTON_STYLE}
          >
            {t("preview.run_repair")}
          </button>
        </section>

        {/* Simulated onWin Redirect Banner */}
        {winTriggered && (
          <div
            role="status"
            aria-live="polite"
            style={{
              border: "1px solid #9dff7a",
              borderRadius: 0,
              color: "#9dff7a",
              padding: "0.65rem 0.85rem",
              marginBottom: "1.25rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <span style={{ overflowWrap: "anywhere" }}>{t("preview.win_notice")}</span>
            <button
              type="button"
              onClick={() => setWinTriggered(false)}
              style={{
                border: "1px solid #9dff7a",
                borderRadius: 0,
                color: "#9dff7a",
                background: "transparent",
                padding: "0.2rem 0.5rem",
                cursor: "pointer",
              }}
            >
              {t("preview.dismiss")}
            </button>
          </div>
        )}

        {/* On-Screen Debug Strip */}
        <section
          aria-label="Event and audio debug strip"
          style={{
            border: "1px solid #666258",
            borderRadius: 0,
            padding: "0.85rem 1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
              borderBottom: "1px solid #666258",
              paddingBottom: "0.5rem",
              marginBottom: "0.5rem",
            }}
          >
            <span style={{ color: "#ffcf7b", fontWeight: 700, fontSize: "0.875rem" }}>
              {t("preview.debug_title")}
            </span>
            <button
              type="button"
              onClick={() => setEvents([])}
              style={{
                border: "1px solid #666258",
                borderRadius: 0,
                color: "#ffcf7b",
                background: "transparent",
                padding: "0.15rem 0.5rem",
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              {t("preview.clear_log")}
            </button>
          </div>

          <div
            role="log"
            aria-live="polite"
            style={{
              maxHeight: "10rem",
              overflowY: "auto",
              fontSize: "0.85rem",
              lineHeight: 1.5,
            }}
          >
            {events.length === 0 ? (
              <p style={{ margin: 0, color: "#ffcf7b" }}>{t("preview.debug_empty")}</p>
            ) : (
              events.map((item, idx) => (
                <p
                  key={`${idx}-${item}`}
                  style={{
                    margin: "0.15rem 0",
                    color: "#ffcf7b",
                    overflowWrap: "anywhere",
                  }}
                >
                  {item}
                </p>
              ))
            )}
          </div>
        </section>
      </div>

      {active === "guestbook" && (
        <GuestbookPanel onClose={handleClose} playClick={playClick} t={t} />
      )}

      {active === "repair" && (
        <SectorRunnerGame
          onWin={handleWin}
          onExit={handleClose}
          playSfx={playSfx}
          t={t}
        />
      )}
    </main>
  );
}

const BUTTON_STYLE: React.CSSProperties = {
  border: "1px solid #ffcf7b",
  borderRadius: 0,
  color: "#ffcf7b",
  backgroundColor: "#1a1a16",
  padding: "0.5rem 0.85rem",
  fontFamily: "inherit",
  fontSize: "0.9rem",
  fontWeight: 700,
  cursor: "pointer",
};
