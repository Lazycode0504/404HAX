"use client";
// src/components/GuestbookPanel.tsx — GUESTBOOK.LOG (Side Quest 1)
// Member 2 component. DO NOT modify prop interface.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { GuestbookEntry, GuestbookProps } from "@/lib/contracts";

export type { GuestbookProps };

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
    message:
      "Followed a link from a BBS. No way back. Leaving this note in case anyone finds it.",
    isSeed: true,
  },
  {
    id: "seed-2",
    timestamp: "1991-11-02 22:07",
    callsign: "GHOST486",
    pathLostOn: "/archive/files",
    message:
      "Drive B failed mid-transfer. Lost 640K of work. If you read this — back up your disks.",
    isSeed: true,
  },
  {
    id: "seed-3",
    timestamp: "1993-08-15 14:55",
    callsign: "PIXELWRAITH",
    pathLostOn: "/docs/manual",
    message:
      "The manual said it was at /docs/manual. It was not. The manual lied.",
    isSeed: true,
  },
  {
    id: "seed-4",
    timestamp: "1995-01-01 00:01",
    callsign: "ANON",
    pathLostOn: "/nope",
    message:
      "Happy new year. Got here by accident. Sector seems stable. Leaving before it isn't.",
    isSeed: true,
  },
];

// External store cache so useSyncExternalStore gets a referentially stable snapshot
let cachedRaw: string | null | undefined = undefined;
let cachedEntries: GuestbookEntry[] = SEED_ENTRIES;
const listeners = new Set<() => void>();

function sanitizePlainText(value: string): string {
  // Strip control characters and angle brackets; React JSX escapes remaining text safely
  return value.replace(/[\u0000-\u001F\u007F<>]/g, "").trim();
}

function sanitizeCallsign(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, MAX_CALLSIGN);
}

function isValidEntry(item: unknown): item is GuestbookEntry {
  if (!item || typeof item !== "object") return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.timestamp === "string" &&
    typeof candidate.callsign === "string" &&
    typeof candidate.message === "string"
  );
}

function readEntriesFromStorage(): GuestbookEntry[] {
  if (typeof window === "undefined") return SEED_ENTRIES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedEntries;

    cachedRaw = raw;
    if (!raw) {
      cachedEntries = SEED_ENTRIES;
      return cachedEntries;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedEntries = SEED_ENTRIES;
      return cachedEntries;
    }

    const userEntries = parsed.filter(isValidEntry).map((entry) => ({
      id: entry.id,
      timestamp: sanitizePlainText(entry.timestamp).slice(0, 16),
      callsign: sanitizeCallsign(entry.callsign) || "ANON",
      message: sanitizePlainText(entry.message).slice(0, MAX_MSG),
      pathLostOn:
        typeof entry.pathLostOn === "string"
          ? sanitizePlainText(entry.pathLostOn).slice(0, 80)
          : undefined,
      isSeed: Boolean(entry.isSeed),
    }));

    const seenIds = new Set(userEntries.map((entry) => entry.id));
    const missingSeeds = SEED_ENTRIES.filter((seed) => !seenIds.has(seed.id));
    cachedEntries = [...missingSeeds, ...userEntries];
    return cachedEntries;
  } catch {
    cachedRaw = undefined;
    cachedEntries = SEED_ENTRIES;
    return cachedEntries;
  }
}

function subscribeGuestbook(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function notifyGuestbookListeners() {
  cachedRaw = undefined;
  listeners.forEach((listener) => listener());
}

function appendEntryToStorage(entry: GuestbookEntry) {
  if (typeof window === "undefined") return;
  try {
    const current = readEntriesFromStorage();
    const userOnly = [...current.filter((e) => !e.isSeed), entry];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userOnly));
  } catch {
    // Handle quota or storage disabled gracefully
  }
  notifyGuestbookListeners();
}

function getServerSnapshot(): GuestbookEntry[] {
  return SEED_ENTRIES;
}

function nowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function GuestbookPanel({
  onClose,
  playClick,
  t,
}: GuestbookProps) {
  const entries = useSyncExternalStore(
    subscribeGuestbook,
    readEntriesFromStorage,
    getServerSnapshot
  );

  const [callsign, setCallsign] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const FOCUSABLE =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playClick();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const nodes = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        );
        if (nodes.length === 0) {
          event.preventDefault();
          return;
        }
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, playClick]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [entries.length]);

  const handleClose = useCallback(() => {
    playClick();
    onClose();
  }, [onClose, playClick]);

  const handleSubmit = useCallback(
    (event?: React.FormEvent) => {
      event?.preventDefault();
      if (cooldown > 0) return;

      const cleanMessage = sanitizePlainText(message).slice(0, MAX_MSG);
      if (!cleanMessage) {
        setError(t("guestbook.error_empty"));
        return;
      }

      setError("");
      const cleanCallsign = sanitizeCallsign(callsign) || "ANON";

      const newEntry: GuestbookEntry = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTimestamp(),
        callsign: cleanCallsign,
        pathLostOn:
          typeof window !== "undefined" ? window.location.pathname : undefined,
        message: cleanMessage,
      };

      appendEntryToStorage(newEntry);
      setMessage("");
      setCallsign("");
      setCooldown(COOLDOWN_S);
      playClick();
    },
    [cooldown, message, callsign, playClick, t]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guestbook-dialog-title"
      style={OVERLAY_STYLE}
    >
      <div ref={dialogRef} style={PANEL_STYLE}>
        {/* Header */}
        <div style={HEADER_STYLE}>
          <h2
            id="guestbook-dialog-title"
            style={{
              margin: 0,
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "#9dff7a",
              overflowWrap: "anywhere",
            }}
          >
            {t("guestbook.title")}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={handleClose}
            style={CLOSE_BTN_STYLE}
            aria-label={t("guestbook.close_aria")}
          >
            {t("guestbook.close")}
          </button>
        </div>

        {/* Log entries */}
        <div
          ref={logContainerRef}
          role="log"
          aria-label={t("guestbook.entries_aria")}
          aria-live="polite"
          style={LOG_LIST_STYLE}
        >
          {entries.map((entry) => (
            <div key={entry.id} style={LOG_ROW_STYLE}>
              <span style={{ color: "#ffcf7b" }}>{entry.timestamp}</span>
              {"  "}
              <span style={{ color: "#9dff7a", fontWeight: 700 }}>
                [{entry.callsign}]
              </span>
              {"  "}
              <span style={{ color: "#ffcf7b" }}>
                &quot;{entry.message}&quot;
              </span>
            </div>
          ))}
        </div>

        {/* Append form */}
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: "0.75rem" }}>
            <label htmlFor="gb-callsign" style={LABEL_STYLE}>
              {t("guestbook.callsign_label")}
            </label>
            <input
              id="gb-callsign"
              type="text"
              value={callsign}
              maxLength={MAX_CALLSIGN}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setCallsign(sanitizeCallsign(e.target.value))}
              placeholder={t("guestbook.callsign_placeholder")}
              aria-label={t("guestbook.callsign_aria")}
              style={INPUT_STYLE}
            />
          </div>

          <div style={{ marginBottom: "0.75rem" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "0.5rem",
                flexWrap: "wrap",
                marginBottom: "0.25rem",
              }}
            >
              <label htmlFor="gb-message" style={{ ...LABEL_STYLE, marginBottom: 0 }}>
                {t("guestbook.message_label")}
              </label>
              <span
                id="gb-counter"
                aria-live="polite"
                style={{
                  color: message.length >= MAX_MSG ? "#9dff7a" : "#ffcf7b",
                  fontSize: "0.8rem",
                }}
              >
                {message.length}/{MAX_MSG}
              </span>
            </div>
            <textarea
              id="gb-message"
              rows={3}
              value={message}
              maxLength={MAX_MSG}
              onChange={(e) => {
                setMessage(e.target.value.slice(0, MAX_MSG));
                if (error) setError("");
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={t("guestbook.placeholder_msg")}
              aria-label={t("guestbook.message_aria")}
              aria-describedby="gb-counter"
              style={{ ...INPUT_STYLE, resize: "vertical" }}
            />
          </div>

          {error && (
            <p
              role="alert"
              style={{
                margin: "0 0 0.75rem",
                padding: "0.35rem 0.5rem",
                border: "1px solid #ffcf7b",
                borderRadius: 0,
                color: "#ffcf7b",
                fontSize: "0.85rem",
              }}
            >
              {error}
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            {cooldown > 0 ? (
              <p
                role="status"
                aria-live="polite"
                style={{
                  margin: 0,
                  color: "#9dff7a",
                  border: "1px solid #666258",
                  borderRadius: 0,
                  padding: "0.35rem 0.65rem",
                  fontSize: "0.85rem",
                }}
              >
                {t("guestbook.cooldown")} {cooldown}s
              </p>
            ) : (
              <button
                type="submit"
                style={SUBMIT_BTN_STYLE}
                aria-label={t("guestbook.submit_aria")}
              >
                {t("guestbook.submit")}
              </button>
            )}

            <span style={{ color: "#ffcf7b", fontSize: "0.78rem" }}>
              {t("guestbook.esc_hint")}
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================
   Strict FILE 04-C Styles (0px corners, 1px borders, >9:1 text)
============================================================ */
const OVERLAY_STYLE: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(26, 26, 22, 0.96)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 50,
  overflowY: "auto",
  padding: "0.75rem",
  boxSizing: "border-box",
};

const PANEL_STYLE: React.CSSProperties = {
  fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
  fontVariantNumeric: "tabular-nums",
  color: "#ffcf7b",
  backgroundColor: "#1a1a16",
  border: "1px solid #666258",
  borderRadius: 0,
  padding: "1rem",
  maxWidth: "68ch",
  width: "100%",
  boxSizing: "border-box",
  overflowX: "hidden",
};

const HEADER_STYLE: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.5rem",
  borderBottom: "1px solid #666258",
  paddingBottom: "0.65rem",
  marginBottom: "0.85rem",
};

const LOG_LIST_STYLE: React.CSSProperties = {
  maxHeight: "14rem",
  overflowY: "auto",
  border: "1px solid #666258",
  borderRadius: 0,
  padding: "0.5rem 0.65rem",
  marginBottom: "1rem",
  backgroundColor: "#1a1a16",
};

const LOG_ROW_STYLE: React.CSSProperties = {
  borderBottom: "1px solid #666258",
  padding: "0.45rem 0",
  lineHeight: 1.5,
  fontSize: "0.85rem",
  overflowWrap: "anywhere",
  wordBreak: "break-word",
};

const LABEL_STYLE: React.CSSProperties = {
  display: "block",
  color: "#ffcf7b",
  fontSize: "0.82rem",
  marginBottom: "0.25rem",
};

const INPUT_STYLE: React.CSSProperties = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  backgroundColor: "#1a1a16",
  border: "1px solid #666258",
  borderRadius: 0,
  color: "#ffcf7b",
  fontFamily: "inherit",
  fontSize: "0.875rem",
  padding: "0.4rem 0.55rem",
};

const CLOSE_BTN_STYLE: React.CSSProperties = {
  color: "#9dff7a",
  border: "1px solid #9dff7a",
  borderRadius: 0,
  backgroundColor: "#1a1a16",
  padding: "0.25rem 0.65rem",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  fontWeight: 700,
  cursor: "pointer",
};

const SUBMIT_BTN_STYLE: React.CSSProperties = {
  color: "#ffcf7b",
  border: "1px solid #ffcf7b",
  borderRadius: 0,
  backgroundColor: "#1a1a16",
  padding: "0.35rem 0.75rem",
  fontFamily: "inherit",
  fontSize: "0.875rem",
  fontWeight: 700,
  cursor: "pointer",
};
