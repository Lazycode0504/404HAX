"use client";
// src/components/SecretFileModal.tsx — SECTOR_00.SYS (Side Quest 5)
// Member 2 component. DO NOT modify prop interface.
// Triggered when user types DIR /A, RECOVER, or clicks disk LED [●] 5 times.

import { useEffect, useRef } from "react";
import type { SecretFileProps } from "@/lib/contracts";

const ASCII_FLOPPY = `
      .-----.
     /|     |\\
    / |.----.|\\
   /  ||    || \\
   |  ||  ░░||  |
   |  ||  ░░||  |
   |  |'----'|  |
   |   ______   |
   |  |______|  |
   \\            /
    \\  5.25"   /
     '---------'
  [SECTOR_00.SYS]
  STATUS: RESTORED
`.trim();

const OPERATOR_MESSAGE = `
SYSTEM OPERATOR LOG — 1989-11-29 03:47
DRIVE: A:   SECTOR: 00   STATUS: ARCHIVED

If you are reading this, you found it.

I am DR. VOSS, night operator on duty.
Maintenance shift. Quiet. Too quiet.

A bad sector appeared on DRIVE A: at 03:12.
I isolated it. Quarantined the manifest.
The main index still looks clean.

But sector 00 remembers every path
that was ever requested and never found.
It keeps them. All of them.

/transmission/deep
/archive/files
/docs/manual
/nope

They are still here. So are you.

You are the first person to open this file
since I wrote it. I do not know when
"now" is for you. But I hope the drive
is still spinning.

Do not format sector 00.

— DR. VOSS, 03:47
  Maintenance Terminal #4
`.trim();

export default function SecretFileModal({ onClose, t }: SecretFileProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Trap focus on mount
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SECTOR_00.SYS — Secret system file"
      style={OVERLAY}
    >
      <div style={PANEL}>
        {/* Header */}
        <div style={PANEL_HEADER}>
          <span style={{ color: "var(--crt-amber)" }}>
            A:\&gt; TYPE SECTOR_00.SYS
          </span>
          <button
            ref={closeRef}
            onClick={onClose}
            style={BTN_GREEN}
            aria-label="Close secret file"
          >
            {t("secret.close")}
          </button>
        </div>

        {/* Badge */}
        <div
          role="status"
          aria-label="Badge unlocked: Sector Archivist"
          style={{
            border: "1px solid var(--crt-green)",
            color: "var(--crt-green)",
            padding: "0.4rem 1rem",
            marginBottom: "1.25rem",
            fontWeight: "bold",
            letterSpacing: "0.05em",
          }}
        >
          {t("secret.badge")}
        </div>

        {/* ASCII floppy — scales safely at 360px */}
        <pre
          aria-label="5.25 inch floppy disk ASCII art"
          style={{
            color: "var(--crt-bezel)",
            fontSize: "clamp(9px, 1.5vw, 13px)",
            lineHeight: 1.3,
            overflowX: "hidden",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            marginBottom: "1.25rem",
          }}
        >
          {ASCII_FLOPPY}
        </pre>

        {/* Operator message */}
        <pre
          aria-label="Night operator log from 1989"
          style={{
            color: "var(--crt-amber)",
            fontSize: "clamp(10px, 1.5vw, 13px)",
            lineHeight: 1.6,
            overflowX: "hidden",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            borderTop: "1px solid var(--crt-bezel)",
            paddingTop: "1rem",
          }}
        >
          {OPERATOR_MESSAGE}
        </pre>

        {/* Close button (bottom) */}
        <button
          onClick={onClose}
          style={{ ...BTN_GREEN, marginTop: "1.25rem" }}
          aria-label="Close secret file"
        >
          {t("secret.close")}
        </button>
      </div>
    </div>
  );
}

/* Styles */
const OVERLAY: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(26,26,22,0.97)",
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
  zIndex: 50,
  overflowY: "auto",
  padding: "1rem",
};

const PANEL: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  color: "var(--crt-amber)",
  border: "1px solid var(--crt-bezel)",
  padding: "1.5rem",
  maxWidth: "60ch",
  width: "100%",
  background: "var(--crt-bg)",
  margin: "auto",
};

const PANEL_HEADER: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.5rem",
  marginBottom: "1rem",
};

const BTN_GREEN: React.CSSProperties = {
  color: "var(--crt-green)",
  border: "1px solid var(--crt-green)",
  padding: "0.25rem 0.75rem",
  background: "transparent",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  cursor: "pointer",
};
