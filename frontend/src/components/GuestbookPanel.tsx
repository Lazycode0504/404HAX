"use client";
// src/components/GuestbookPanel.tsx — GUESTBOOK.LOG (Side Quest 1)
// Member 2 component. DO NOT modify prop interface.

import { useState, useEffect, useCallback, useRef } from "react";
import type { GuestbookEntry, GuestbookProps } from "@/lib/contracts";

const STORAGE_KEY = "insert_disk_404_guestbook";
const MAX_MSG = 120;
const MAX_CALLSIGN = 12;
const COOLDOWN_S = 5;

const SEED_ENTRIES: GuestbookEntry[] = [
  {
    id: "seed-1",
    timestamp: "1989-04-07 03:14",
    callsign: "V0YAG3R",
    pathLostOn: "/transmission/deep",
    message: "Followed a link from a BBS. No way back. Leaving this note in case anyone finds it.",
    isSeed: true,
  },
  {
    id: "seed-2",
    timestamp: "1991-11-02 22:07",
    callsign: "GHOST486",
    pathLostOn: "/archive/files",
    message: "Drive B failed mid-transfer. Lost 640K of work. If you read this — back up your disks.",
    isSeed: true,
  },
  {
    id: "seed-3",
    timestamp: "1993-08-15 14:55",
    callsign: "PIXELWRAITH",
    pathLostOn: "/docs/manual",
    message: "The manual said it was at /docs/manual. It was not. The manual lied.",
    isSeed: true,
  },
  {
    id: "seed-4",
    timestamp: "1995-01-01 00:01",
    callsign: "ANON",
    pathLostOn: "/nope",
    message: "Happy new year. Got here by accident. Sector seems stable. Leaving before it isn't.",
    isSeed: true,
  },
];

function loadEntries(): GuestbookEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_ENTRIES;
    const parsed = JSON.parse(raw) as GuestbookEntry[];
    // Merge seeds if missing
    const ids = new Set(parsed.map((e) => e.id));
    const seeds = SEED_ENTRIES.filter((s) => !ids.has(s.id));
    return [...seeds, ...parsed];
  } catch {
    return SEED_ENTRIES;
  }
}

function saveEntries(entries: GuestbookEntry[]) {
  try {
    // Only persist non-seed entries to keep storage lean
    const toSave = entries.filter((e) => !e.isSeed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // localStorage quota — fail silently
  }
}

function sanitize(str: string): string {
  // Plain-text only: strip any angle brackets / HTML entities
  return str.replace(/[<>&"'`]/g, "").trim();
}

function nowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function GuestbookPanel({ onClose, playClick, t }: GuestbookProps) {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [callsign, setCallsign] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setEntries(loadEntries());
    // Focus close button for keyboard users
    closeRef.current?.focus();
  }, []);

  // Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { playClick(); onClose(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, playClick]);

  // Cooldown ticker
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const handleSubmit = useCallback(() => {
    if (cooldown > 0) return;
    const cleanMsg = sanitize(message);
    if (!cleanMsg) { setError(t("guestbook.error_empty")); return; }
    setError("");

    const cleanSign = sanitize(callsign)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, MAX_CALLSIGN) || "ANON";

    const entry: GuestbookEntry = {
      id: `user-${Date.now()}`,
      timestamp: nowTimestamp(),
      callsign: cleanSign,
      pathLostOn: typeof window !== "undefined" ? window.location.pathname : undefined,
      message: cleanMsg.slice(0, MAX_MSG),
    };

    const updated = [...entries, entry];
    setEntries(updated);
    saveEntries(updated);
    setMessage("");
    setCallsign("");
    setCooldown(COOLDOWN_S);
    playClick();
  }, [cooldown, message, callsign, entries, playClick, t]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("guestbook.title")}
      style={OVERLAY}
    >
      <div style={PANEL} onKeyDown={(e) => { if (e.key === "Escape") { playClick(); onClose(); } }}>
        {/* Title */}
        <div style={PANEL_HEADER}>
          <span style={{ color: "var(--crt-green)" }}>═══ {t("guestbook.title")} ═══</span>
          <button
            ref={closeRef}
            onClick={() => { playClick(); onClose(); }}
            style={BTN_GREEN}
            aria-label="Close guestbook"
          >
            {t("guestbook.close")}
          </button>
        </div>

        {/* Entry list */}
        <div
          role="log"
          aria-label="Guestbook entries"
          aria-live="polite"
          style={{ maxHeight: "14rem", overflowY: "auto", marginBottom: "1rem" }}
        >
          {entries.map((e) => (
            <div
              key={e.id}
              style={{
                borderBottom: "1px solid var(--crt-bezel)",
                padding: "0.4rem 0",
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: "var(--crt-bezel)" }}>{e.timestamp}</span>
              {"  "}
              <span style={{ color: "var(--crt-green)" }}>[{e.callsign}]</span>
              {"  "}
              <span
                style={{ color: "var(--crt-amber)", overflowWrap: "anywhere" }}
              >
                &ldquo;{e.message}&rdquo;
              </span>
              {e.pathLostOn && (
                <span style={{ color: "var(--crt-bezel)", fontSize: "0.8em" }}>
                  {" "}@{e.pathLostOn}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Input form */}
        <div>
          {/* Callsign */}
          <label
            htmlFor="gb-callsign"
            style={{ display: "block", color: "var(--crt-bezel)", marginBottom: "0.2rem" }}
          >
            {t("guestbook.callsign_label")}
          </label>
          <input
            id="gb-callsign"
            type="text"
            value={callsign}
            maxLength={MAX_CALLSIGN}
            onChange={(e) =>
              setCallsign(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, MAX_CALLSIGN))
            }
            placeholder="ANON"
            aria-label="Callsign (optional)"
            style={INPUT_STYLE}
          />

          {/* Message */}
          <label
            htmlFor="gb-message"
            style={{ display: "block", color: "var(--crt-bezel)", margin: "0.75rem 0 0.2rem" }}
          >
            {t("guestbook.message_label")}
          </label>
          <textarea
            id="gb-message"
            rows={3}
            value={message}
            maxLength={MAX_MSG}
            onChange={(e) => { setMessage(e.target.value.slice(0, MAX_MSG)); setError(""); }}
            placeholder={t("guestbook.placeholder_msg")}
            aria-label="Message, max 120 characters"
            aria-describedby="gb-counter"
            style={{ ...INPUT_STYLE, resize: "vertical", width: "100%" }}
          />
          <p id="gb-counter" style={{ color: "var(--crt-bezel)", fontSize: "0.8em", textAlign: "right" }}>
            {message.length}/{MAX_MSG}
          </p>

          {/* Error */}
          {error && (
            <p role="alert" style={{ color: "var(--crt-amber)", marginBottom: "0.5rem" }}>
              {error}
            </p>
          )}

          {/* Submit / cooldown */}
          {cooldown > 0 ? (
            <p
              aria-live="polite"
              aria-label={`Submit cooldown: ${cooldown} seconds remaining`}
              style={{ color: "var(--crt-bezel)" }}
            >
              {t("guestbook.cooldown")} {cooldown}s
            </p>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={cooldown > 0}
              style={BTN_AMBER}
              aria-label="Sign the guestbook"
            >
              {t("guestbook.submit")}
            </button>
          )}
        </div>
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
  alignItems: "center",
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
};

const PANEL_HEADER: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.5rem",
  marginBottom: "1rem",
};

const INPUT_STYLE: React.CSSProperties = {
  display: "block",
  background: "transparent",
  border: "1px solid var(--crt-bezel)",
  color: "var(--crt-amber)",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  padding: "0.3rem 0.5rem",
  width: "100%",
  outline: "none",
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

const BTN_AMBER: React.CSSProperties = {
  color: "var(--crt-amber)",
  border: "1px solid var(--crt-amber)",
  padding: "0.25rem 0.75rem",
  background: "transparent",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  cursor: "pointer",
};
