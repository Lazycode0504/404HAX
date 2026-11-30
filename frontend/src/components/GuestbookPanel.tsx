"use client";
// src/components/GuestbookPanel.tsx
// Permanent side-by-side square GUESTBOOK.LOG retro chat panel.
// Adapts seamlessly to Dark CRT, Morning Daylight White, and Overdrive themes.
// Preserves exact GuestbookProps signature from shared/contracts.ts.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { GuestbookEntry, GuestbookProps } from "@/lib/contracts";
import type { M2ThemeId } from "@/lib/m2Themes";
import styles from "./GuestbookPanel.module.css";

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

let cachedRaw: string | null | undefined = undefined;
let cachedEntries: GuestbookEntry[] = SEED_ENTRIES;
const listeners = new Set<() => void>();

function sanitizePlainText(value: string): string {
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
    // Handle storage quota / disabled storage cleanly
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
  inline = true,
  theme = "night",
}: GuestbookProps & { inline?: boolean; theme?: M2ThemeId }) {
  const entries = useSyncExternalStore(
    subscribeGuestbook,
    readEntriesFromStorage,
    getServerSnapshot
  );

  const [callsign, setCallsign] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [latestPostedId, setLatestPostedId] = useState<string | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [entries.length]);

  useEffect(() => {
    if (inline) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playClick();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inline, onClose, playClick]);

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
      const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      const newEntry: GuestbookEntry = {
        id,
        timestamp: nowTimestamp(),
        callsign: cleanCallsign,
        pathLostOn:
          typeof window !== "undefined" ? window.location.pathname : undefined,
        message: cleanMessage,
      };

      appendEntryToStorage(newEntry);
      setLatestPostedId(id);
      setMessage("");
      setCallsign("");
      setCooldown(COOLDOWN_S);
      playClick();
    },
    [callsign, cooldown, message, playClick, t]
  );

  return (
    <div className={styles.panelRoot} data-theme={theme}>
      {/* Live Signal Header */}
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>
          <span className={styles.signalDot} aria-hidden="true">
            ●
          </span>
          <span>{t("guestbook.live_title")}</span>
        </h2>
        <span className={styles.countBadge}>
          {entries.length} {t("guestbook.count_suffix")}
        </span>
      </div>

      {/* Scrollable Chat / Log Feed */}
      <div
        ref={feedRef}
        role="log"
        aria-label={t("guestbook.entries_aria")}
        aria-live="polite"
        className={styles.feed}
      >
        {entries.map((entry) => {
          const isNew = entry.id === latestPostedId;
          const timeShort = entry.timestamp.slice(-5);
          return (
            <article
              key={entry.id}
              className={`${styles.msgCard} ${isNew ? styles.msgNew : ""}`}
            >
              <div className={styles.msgMeta}>
                <span className={styles.callsign}>[{entry.callsign}]</span>
                <time
                  dateTime={entry.timestamp}
                  title={entry.timestamp}
                  className={styles.timestamp}
                >
                  {timeShort}
                </time>
              </div>
              <p className={styles.msgBody}>{entry.message}</p>
            </article>
          );
        })}
      </div>

      {/* Live Composer with Explicit Labels + Prompt + Character Counter */}
      <form onSubmit={handleSubmit} className={styles.composer} noValidate>
        <div className={styles.promptBar}>
          <span>
            {t("guestbook.prompt")}
            <span className={styles.cursorBlock} aria-hidden="true">
              █
            </span>
          </span>
          <span id="gb-counter" aria-live="off">
            {message.length}/{MAX_MSG}
          </span>
        </div>

        <div className={styles.inputRow}>
          <label htmlFor="gb-callsign" className={styles.visuallyHidden}>
            {t("guestbook.callsign_label")}
          </label>
          <input
            id="gb-callsign"
            type="text"
            value={callsign}
            maxLength={MAX_CALLSIGN}
            autoComplete="nickname"
            spellCheck={false}
            onChange={(e) => setCallsign(sanitizeCallsign(e.target.value))}
            placeholder={t("guestbook.callsign_placeholder")}
            className={styles.inputField}
          />

          <div className={styles.composeRow}>
            <label htmlFor="gb-message" className={styles.visuallyHidden}>
              {t("guestbook.message_label")}
            </label>
            <input
              id="gb-message"
              type="text"
              value={message}
              maxLength={MAX_MSG}
              autoComplete="off"
              onChange={(e) => {
                setMessage(e.target.value.slice(0, MAX_MSG));
                if (error) setError("");
              }}
              placeholder={t("guestbook.placeholder_msg")}
              aria-describedby="gb-counter"
              aria-invalid={Boolean(error)}
              className={styles.inputField}
            />
            <button
              type="submit"
              disabled={cooldown > 0}
              aria-label={t("guestbook.submit_aria")}
              className={styles.sendBtn}
            >
              {cooldown > 0 ? `${cooldown}s` : t("guestbook.send")}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className={styles.errorBox}>
            {error}
          </p>
        )}

        {cooldown > 0 && (
          <div role="status" aria-live="polite" className={styles.cooldownNote}>
            {t("guestbook.cooldown")} {cooldown}s
          </div>
        )}
      </form>
    </div>
  );
}
