"use client";

import { useCallback, useRef, useState } from "react";
import GuestbookPanel from "@/components/GuestbookPanel";
import SectorRunnerGame from "@/components/SectorRunnerGame";
import { translateM2 } from "@/lib/m2Strings";

function noopPlayClick() {
  // Audio hook slot reserved for Member 3 Web Audio integration
}

function noopPlaySfx(_type: "jump" | "hit" | "win") {
  // Audio hook slot reserved for Member 3 Web Audio integration
}

export default function Vector404Page() {
  const [guestbookOpen, setGuestbookOpen] = useState(false);
  const guestbookBtnRef = useRef<HTMLButtonElement>(null);

  const openGuestbook = useCallback(() => {
    noopPlayClick();
    setGuestbookOpen(true);
  }, []);

  const closeGuestbook = useCallback(() => {
    setGuestbookOpen(false);
    // Restore keyboard focus to the triggering toggle button
    window.requestAnimationFrame(() => {
      guestbookBtnRef.current?.focus();
    });
  }, []);

  const handleWin = useCallback(() => {
    window.location.assign("/");
  }, []);

  const handleStay = useCallback(() => {
    // Player opted to stay on the 404 screen instead of redirecting home
  }, []);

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
            {translateM2("error.header")}
          </h1>

          <a
            href="/"
            aria-label={translateM2("error.return_home_aria")}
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
            {translateM2("error.return_home")}
          </a>
        </header>

        {/* Central Vector Parkour Runner */}
        <section aria-label={translateM2("error.stage_aria")}>
          <SectorRunnerGame
            onWin={handleWin}
            onExit={handleStay}
            playSfx={noopPlaySfx}
            t={translateM2}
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
            {translateM2("error.controls_legend")}
          </p>

          <button
            ref={guestbookBtnRef}
            type="button"
            onClick={openGuestbook}
            aria-expanded={guestbookOpen}
            aria-label={translateM2("error.guestbook_open_aria")}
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
            {translateM2("error.guestbook_btn")}
          </button>
        </footer>
      </div>

      {guestbookOpen && (
        <GuestbookPanel
          onClose={closeGuestbook}
          playClick={noopPlayClick}
          t={translateM2}
        />
      )}
    </main>
  );
}
