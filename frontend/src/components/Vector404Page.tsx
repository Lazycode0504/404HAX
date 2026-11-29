"use client";

import { useCallback, useEffect, useState } from "react";
import SectorRunnerGame from "@/components/SectorRunnerGame";

const EN_STRINGS: Record<string, string> = {
  "error.header": "ERR 404 // LOST SECTOR",
  "error.return_home": "[RETURN HOME]",
  "error.return_home_aria": "Return to homepage",
  "error.controls_legend": "[W / ↑] JUMP   •   [S / ↓] LEAN DOWN",
  "error.guestbook_btn": "[GUESTBOOK.LOG]",
  "error.guestbook_open_aria": "Open Guestbook of the Lost",
  "runner.progress_aria": "Sector recovery progress",
  "runner.recovery_prefix": "RECOVERY:",
  "runner.canvas_aria":
    "Vector parkour sector runner canvas. Press W or ArrowUp to jump, S or ArrowDown to lean down.",
  "runner.idle_prompt": "PRESS W / ↑ OR TAP CANVAS TO SPRINT",
  "runner.start_btn": "[START RUN]",
  "runner.impact": "IMPACT DETECTED — PRESS W / ↑ TO RETRY",
  "runner.retry_btn": "[RETRY]",
  "runner.win_prefix": "SECTOR RESTORED — REDIRECTING HOME IN",
  "runner.play_again": "[PLAY AGAIN]",
  "runner.stay": "[STAY]",
  "runner.restored_stay": "SECTOR RESTORED — REDIRECT CANCELLED",
  "runner.autorepair": "[AUTO-REPAIR & GO HOME]",
  "runner.autorepair_aria": "Auto-repair sector and return to homepage",
  "runner.jump_btn": "[ ▲ JUMP ]",
  "runner.jump_aria": "Jump",
  "runner.lean_btn": "[ ▼ LEAN DOWN ]",
  "runner.lean_aria": "Hold to lean down and slide",
  "guestbook.drawer_title": "GUESTBOOK.LOG",
  "guestbook.drawer_pending": "READ / SIGN LOGBOOK CONNECTS IN PHASE 3",
  "guestbook.close": "[CLOSE]",
};

function t(key: string): string {
  return EN_STRINGS[key] ?? key;
}

function noopPlaySfx(_type: "jump" | "hit" | "win") {
  // Audio hook slot reserved for Member 3 Web Audio integration
}

export default function Vector404Page() {
  const [guestbookOpen, setGuestbookOpen] = useState(false);

  const closeGuestbook = useCallback(() => {
    setGuestbookOpen(false);
  }, []);

  const handleWin = useCallback(() => {
    window.location.assign("/");
  }, []);

  const handleStay = useCallback(() => {
    // Player opted to stay on the 404 screen instead of redirecting home
  }, []);

  useEffect(() => {
    if (!guestbookOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeGuestbook();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeGuestbook, guestbookOpen]);

  return (
    <main
      style={{
        minHeight: "100dvh",
        width: "100%",
        backgroundColor: "#1a1a16",
        color: "#ffcf7b",
        fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
        fontVariantNumeric: "tabular-nums",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        boxSizing: "border-box",
        overflowX: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "740px",
          border: "1px solid #666258",
          borderRadius: 0,
          backgroundColor: "#1a1a16",
          padding: "1rem",
          boxSizing: "border-box",
        }}
      >
        {/* Single-line Header + Unmistakable Return Home */}
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            borderBottom: "1px solid #666258",
            paddingBottom: "0.75rem",
            marginBottom: "0.85rem",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "1rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: "#ffcf7b",
            }}
          >
            {t("error.header")}
          </h1>

          <a
            href="/"
            aria-label={t("error.return_home_aria")}
            style={{
              display: "inline-block",
              border: "1px solid #9dff7a",
              borderRadius: 0,
              color: "#9dff7a",
              backgroundColor: "#1a1a16",
              padding: "0.3rem 0.75rem",
              fontSize: "0.875rem",
              fontWeight: 700,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {t("error.return_home")}
          </a>
        </header>

        {/* Central Vector Parkour Runner */}
        <section aria-label="Sector recovery parkour game">
          <SectorRunnerGame
            onWin={handleWin}
            onExit={handleStay}
            playSfx={noopPlaySfx}
            t={t}
            paused={guestbookOpen}
          />
        </section>

        {/* 1-Line Control Legend + Secondary Guestbook Toggle */}
        <footer
          style={{
            marginTop: "0.85rem",
            borderTop: "1px solid #666258",
            paddingTop: "0.75rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <p
            style={{
              margin: 0,
              color: "#ffcf7b",
              fontSize: "0.85rem",
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            {t("error.controls_legend")}
          </p>

          <button
            type="button"
            onClick={() => setGuestbookOpen(true)}
            aria-expanded={guestbookOpen}
            aria-label={t("error.guestbook_open_aria")}
            style={{
              border: "1px solid #ffcf7b",
              borderRadius: 0,
              backgroundColor: "#1a1a16",
              color: "#ffcf7b",
              padding: "0.3rem 0.7rem",
              fontFamily: "inherit",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {t("error.guestbook_btn")}
          </button>
        </footer>
      </div>

      {/* Phase 1-2 Secondary Guestbook Drawer Placeholder (Connects GuestbookPanel in Phase 3) */}
      {guestbookOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("guestbook.drawer_title")}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(26, 26, 22, 0.96)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            zIndex: 50,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "560px",
              border: "1px solid #666258",
              borderRadius: 0,
              backgroundColor: "#1a1a16",
              padding: "1rem",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.5rem",
                borderBottom: "1px solid #666258",
                paddingBottom: "0.6rem",
                marginBottom: "0.85rem",
              }}
            >
              <span style={{ color: "#9dff7a", fontWeight: 700 }}>
                {t("guestbook.drawer_title")}
              </span>
              <button
                type="button"
                autoFocus
                onClick={closeGuestbook}
                style={{
                  border: "1px solid #9dff7a",
                  borderRadius: 0,
                  backgroundColor: "#1a1a16",
                  color: "#9dff7a",
                  padding: "0.25rem 0.65rem",
                  fontFamily: "inherit",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {t("guestbook.close")}
              </button>
            </div>
            <p style={{ margin: 0, color: "#ffcf7b", fontSize: "0.875rem" }}>
              {t("guestbook.drawer_pending")}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
