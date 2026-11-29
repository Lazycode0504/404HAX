"use client";

import { useCallback, useEffect, useState } from "react";

const EN_STRINGS: Record<string, string> = {
  "error.header": "ERR 404 // LOST SECTOR",
  "error.return_home": "[RETURN HOME]",
  "error.return_home_aria": "Return to homepage",
  "error.recovery_label": "RECOVERY: [----------] 0%",
  "error.stage_title": "INSERT DISK 404 // VECTOR RUNNER STAGE",
  "error.stage_subtitle": "PLAYABLE PARKOUR RECOVERY MODULE CONNECTS IN PHASE 2",
  "error.controls_legend": "[W / ↑] JUMP   •   [S / ↓] LEAN DOWN",
  "error.guestbook_btn": "[GUESTBOOK.LOG]",
  "error.guestbook_open_aria": "Open Guestbook of the Lost",
  "guestbook.drawer_title": "GUESTBOOK.LOG",
  "guestbook.drawer_pending": "READ / SIGN LOGBOOK CONNECTS IN PHASE 3",
  "guestbook.close": "[CLOSE]",
};

function t(key: string): string {
  return EN_STRINGS[key] ?? key;
}

export default function Vector404Page() {
  const [guestbookOpen, setGuestbookOpen] = useState(false);

  const closeGuestbook = useCallback(() => {
    setGuestbookOpen(false);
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
            marginBottom: "1rem",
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

          {/* Native anchor ensures full clean load back to the static homepage */}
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

        {/* Central Runner Stage (Front & Center) */}
        <section aria-label="Sector recovery runner stage">
          <div
            style={{
              color: "#9dff7a",
              fontSize: "0.85rem",
              fontWeight: 700,
              marginBottom: "0.5rem",
            }}
          >
            {t("error.recovery_label")}
          </div>

          <div
            style={{
              width: "100%",
              minHeight: "220px",
              border: "1px solid #666258",
              borderRadius: 0,
              backgroundColor: "#1a1a16",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "1.25rem",
              boxSizing: "border-box",
            }}
          >
            <p
              style={{
                margin: 0,
                color: "#ffcf7b",
                fontWeight: 700,
                fontSize: "0.95rem",
              }}
            >
              {t("error.stage_title")}
            </p>
            <p
              style={{
                margin: "0.5rem 0 0",
                color: "#9dff7a",
                fontSize: "0.82rem",
              }}
            >
              {t("error.stage_subtitle")}
            </p>
          </div>
        </section>

        {/* 1-Line Control Legend + Secondary Guestbook Toggle */}
        <footer
          style={{
            marginTop: "0.85rem",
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

      {/* Phase 1 Secondary Guestbook Drawer Placeholder (Replaced in Phase 3) */}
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
