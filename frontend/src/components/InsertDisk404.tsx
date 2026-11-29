"use client";
// src/components/InsertDisk404.tsx
// Core CRT Recovery Terminal — Member 1's shell.
// Manages modal state machine and wires Member 2 & 3 components/hooks.

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import GuestbookPanel from "./GuestbookPanel";
import SecretFileModal from "./SecretFileModal";
import SectorRunnerGame from "./SectorRunnerGame";

type ModalState = null | "repair" | "guestbook" | "secret" | "recovery_log";

// --------------- Minimal stub hooks for Phase 1 -------------------------
// Real hooks will come from Member 3. These stubs match the same interface.

function useI18nStub() {
  const dict: Record<string, string> = {
    "nav.home": "HOME",
    "nav.archive": "ARCHIVE",
    "nav.status": "STATUS",
    "nav.about": "ABOUT",
    "terminal.title": "INSERT DISK 404",
    "terminal.subtitle": "CRT RECOVERY TERMINAL v1.89",
    "terminal.drive": "DRIVE A:",
    "terminal.error": "READ ERROR — SECTOR NOT FOUND",
    "terminal.path": "MISSING PATH",
    "terminal.help": "HELP",
    "terminal.dir": "DIR A:\\",
    "terminal.clear": "CLEAR",
    "terminal.home": "MOUNT HOME [/]",
    "terminal.prompt": "A:\\>",
    "terminal.recovery_log": "RECOVERY_LOG.TXT",
    "terminal.repair": "REPAIR.EXE",
    "terminal.guestbook": "GUESTBOOK.LOG",
    "terminal.secret": "SECTOR_00.SYS",
    "terminal.secret_hint": "[LOCKED]",
    "terminal.fuzzy_prefix": "NEAREST VALID INODE:",
    "terminal.fuzzy_mount": "PRESS [Y] OR CLICK TO MOUNT",
    "terminal.sfx_off": "[SFX: OFF]",
    "terminal.sfx_on": "[SFX: ON]",
    "terminal.offline": "DISK: LOCAL ONLY (OFFLINE)",
    "terminal.online": "ONLINE",
    "terminal.led": "●",
    "terminal.lang": "LANG:",
    "cmd.help_text":
      "HELP   DIR   DIR /A   OPEN <file>   CD <path>   RUN REPAIR.EXE   CLEAR   RECOVER   LANG <en|hi|es>",
    "cmd.unknown": "Unknown command. Type HELP for commands.",
    "recovery_log.title": "RECOVERY_LOG.TXT",
    "recovery_log.line1": "2026-11-29 17:17  SYSTEM  Boot sequence initiated.",
    "recovery_log.line2": "2026-11-29 17:17  SYSTEM  Sector read failure detected.",
    "recovery_log.line3": "2026-11-29 17:17  SYSTEM  Attempting recovery...",
    "recovery_log.line4": "2026-11-29 17:18  SYSTEM  RECOVERY_LOG.TXT mounted.",
    "recovery_log.line5": "2026-11-29 17:18  SYSTEM  Awaiting operator command.",
    "game.jump": "SPACE / ↑ to jump  •  ↓ to duck  •  ESC to exit",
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
  const t = (key: string) => dict[key] ?? key;
  const [lang, setLang] = useState<"en" | "hi" | "es">("en");
  return { t, lang, setLang };
}

function useRetroAudioStub() {
  return {
    sfxEnabled: false,
    toggleSfx: () => {},
    playClick: () => {},
    playBeep: () => {},
    playDialup: () => {},
    playGameSfx: (_e: "jump" | "hit" | "win") => {},
  };
}

function useOfflineStatusStub() {
  const [isOnline, setIsOnline] = useState(true);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    setIsOnline(navigator.onLine);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return { isOnline };
}

function useFuzzyRouteStub(currentPath: string) {
  const VALID = ["/", "/archive", "/status", "/about"];
  function levenshtein(a: string, b: string): number {
    const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
    );
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        dp[i][j] =
          a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    return dp[a.length][b.length];
  }
  let best: { path: string; distance: number } | null = null;
  for (const v of VALID) {
    if (v === "/") continue;
    const d = levenshtein(currentPath, v);
    if (!best || d < best.distance) best = { path: v, distance: d };
  }
  if (!best || best.distance > 5) return null;
  return best;
}
// -------------------------------------------------------------------------

const BOOT_DURATION_MS = 800;

export default function InsertDisk404() {
  const router = useRouter();
  const { t, lang, setLang } = useI18nStub();
  const { sfxEnabled, toggleSfx, playClick, playGameSfx } = useRetroAudioStub();
  const { isOnline } = useOfflineStatusStub();

  const [modal, setModal] = useState<ModalState>(null);
  const [booting, setBooting] = useState(true);
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [ledClicks, setLedClicks] = useState(0);
  const [cmdInput, setCmdInput] = useState("");
  const [cmdOutput, setCmdOutput] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState("/");
  const fuzzy = useFuzzyRouteStub(currentPath);
  const inputRef = useRef<HTMLInputElement>(null);

  // Boot sequence
  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), BOOT_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  // Grab current pathname
  useEffect(() => {
    setCurrentPath(window.location.pathname);
  }, []);

  // LED Easter-egg: 5 clicks unlock secret
  const handleLedClick = useCallback(() => {
    playClick();
    setLedClicks((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        setSecretUnlocked(true);
        setModal("secret");
        return 0;
      }
      return next;
    });
  }, [playClick]);

  const closeModal = useCallback(() => {
    playClick();
    setModal(null);
  }, [playClick]);

  // Terminal command processor
  const handleCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim().toUpperCase();
      if (!cmd) return;
      const tokens = cmd.split(/\s+/);
      const verb = tokens[0];
      let out = "";

      if (verb === "HELP" || verb === "?") {
        out = t("cmd.help_text");
      } else if (verb === "CLEAR" || verb === "CLS") {
        setCmdOutput([]);
        return;
      } else if (verb === "DIR") {
        if (tokens[1] === "/A") {
          setSecretUnlocked(true);
          out =
            "RECOVERY_LOG.TXT   4,096 B\nREPAIR.EXE        32,768 B\nGUESTBOOK.LOG      8,192 B\nSECTOR_00.SYS     [HIDDEN — NOW VISIBLE]";
        } else {
          out =
            "RECOVERY_LOG.TXT   4,096 B\nREPAIR.EXE        32,768 B\nGUESTBOOK.LOG      8,192 B";
        }
      } else if (verb === "RECOVER") {
        setSecretUnlocked(true);
        setModal("secret");
        out = "Sector recovery initiated — SECTOR_00.SYS unlocked.";
      } else if (verb === "OPEN" || verb === "CAT") {
        const target = tokens[1] ?? "";
        if (target === "RECOVERY_LOG.TXT") {
          setModal("recovery_log");
        } else if (target === "GUESTBOOK.LOG") {
          setModal("guestbook");
        } else if (target === "SECTOR_00.SYS") {
          if (secretUnlocked) {
            setModal("secret");
          } else {
            out = "ACCESS DENIED — file is hidden. Use DIR /A or RECOVER.";
          }
        } else {
          out = `File not found: ${tokens[1] ?? "(none)"}`;
        }
      } else if (verb === "RUN" || verb === "REPAIR") {
        const target = tokens[1] ?? verb;
        if (target === "REPAIR.EXE" || verb === "REPAIR") {
          setModal("repair");
        } else {
          out = `Cannot run: ${target}`;
        }
      } else if (verb === "CD" || verb === "MOUNT") {
        const dest = tokens[1] ?? "";
        const valid = ["/", "/archive", "/status", "/about"];
        if (valid.includes(dest.toLowerCase())) {
          router.push(dest.toLowerCase());
        } else {
          out = `Invalid path: ${dest}. Valid: / /archive /status /about`;
        }
      } else if (verb === "LANG") {
        const code = tokens[1]?.toLowerCase();
        if (code === "en" || code === "hi" || code === "es") {
          setLang(code);
          out = `Language set to: ${code.toUpperCase()}`;
        } else {
          out = "LANG <en|hi|es>";
        }
      } else {
        out = t("cmd.unknown");
      }

      if (out) {
        setCmdOutput((prev) => [
          ...prev,
          `${t("terminal.prompt")} ${raw}`,
          out,
        ]);
      } else {
        setCmdOutput((prev) => [...prev, `${t("terminal.prompt")} ${raw}`]);
      }
    },
    [t, router, secretUnlocked, setLang]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleCommand(cmdInput);
        setCmdInput("");
      }
    },
    [cmdInput, handleCommand]
  );

  // Global [Y] key for fuzzy mount
  useEffect(() => {
    if (!fuzzy) return;
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === "y" ||
        e.key === "Y" &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA"
      ) {
        router.push(fuzzy.path);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [fuzzy, router]);

  /* =========================================================
     BOOT SEQUENCE SCREEN
  ========================================================= */
  if (booting) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="CRT boot sequence"
        style={{
          background: "var(--crt-bg)",
          color: "var(--crt-amber)",
          fontFamily: "var(--font-mono)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "1rem",
          textAlign: "center",
        }}
      >
        <pre
          aria-hidden="true"
          style={{ color: "var(--crt-bezel)", fontSize: "clamp(10px, 1.2vw, 13px)" }}
        >
{`╔═══════════════════════════════╗
║  DRIVE A:\\  BIOS v1.89.404    ║
╚═══════════════════════════════╝`}
        </pre>
        <p style={{ marginTop: "1rem" }}>
          Checking sectors
          <span className="blink" aria-hidden="true">
            {" "}
            ▌
          </span>
        </p>
        <p style={{ color: "var(--crt-bezel)", fontSize: "0.85em", marginTop: "0.5rem" }}>
          READ ERROR — SECTOR NOT FOUND
        </p>
      </div>
    );
  }

  /* =========================================================
     RECOVERY LOG MODAL (inline panel, no component needed)
  ========================================================= */
  const RecoveryLogPanel = () => (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RECOVERY_LOG.TXT"
      style={MODAL_STYLE}
      onKeyDown={(e) => e.key === "Escape" && closeModal()}
    >
      <div style={MODAL_INNER_STYLE}>
        <p style={{ color: "var(--crt-green)", marginBottom: "1rem" }}>
          ═══ {t("recovery_log.title")} ═══
        </p>
        {["line1", "line2", "line3", "line4", "line5"].map((k) => (
          <p key={k} style={{ color: "var(--crt-bezel)", margin: "0.1rem 0" }}>
            {t(`recovery_log.${k}`)}
          </p>
        ))}
        <button
          onClick={closeModal}
          autoFocus
          style={BTN_STYLE}
          aria-label="Close recovery log"
        >
          [CLOSE]
        </button>
      </div>
    </div>
  );

  /* =========================================================
     MAIN TERMINAL
  ========================================================= */
  return (
    <div
      style={{
        background: "var(--crt-bg)",
        color: "var(--crt-amber)",
        fontFamily: "var(--font-mono)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
      }}
    >
      {/* ── TOP STATUS BAR ─────────────────────────────── */}
      <header
        role="banner"
        style={{
          borderBottom: "1px solid var(--crt-bezel)",
          padding: "0.4rem 1rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "0.8em",
        }}
      >
        {/* LED + title */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <button
            aria-label={`Disk activity LED — click ${5 - ledClicks} more times to unlock secret sector`}
            onClick={handleLedClick}
            title={`${5 - ledClicks} clicks remaining to unlock SECTOR_00.SYS`}
            style={{
              color: secretUnlocked ? "var(--crt-green)" : "var(--crt-amber)",
              fontSize: "1.1em",
              lineHeight: 1,
              padding: "0 0.2rem",
            }}
            className={secretUnlocked ? "" : "blink"}
          >
            {t("terminal.led")}
          </button>
          <span style={{ color: "var(--crt-green)", fontWeight: "bold" }}>
            INSERT DISK 404
          </span>
          <span style={{ color: "var(--crt-bezel)" }}>DRIVE A:</span>
        </div>

        {/* Controls */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          <span
            style={{
              color: isOnline ? "var(--crt-bezel)" : "var(--crt-green)",
              fontSize: "0.85em",
            }}
          >
            {isOnline ? t("terminal.online") : t("terminal.offline")}
          </span>

          <button
            onClick={toggleSfx}
            aria-pressed={sfxEnabled}
            aria-label={sfxEnabled ? "Disable sound effects" : "Enable sound effects"}
            style={CTRL_BTN_STYLE}
          >
            {sfxEnabled ? t("terminal.sfx_on") : t("terminal.sfx_off")}
          </button>

          {(["en", "hi", "es"] as const).map((l) => (
            <button
              key={l}
              onClick={() => { playClick(); setLang(l); }}
              aria-label={`Switch language to ${l.toUpperCase()}`}
              aria-pressed={lang === l}
              style={{
                ...CTRL_BTN_STYLE,
                color: lang === l ? "var(--crt-green)" : "var(--crt-bezel)",
              }}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {/* ── MAIN BODY ──────────────────────────────────── */}
      <main
        style={{
          flex: 1,
          padding: "1rem",
          maxWidth: "80ch",
          width: "100%",
          margin: "0 auto",
        }}
      >
        {/* Error header */}
        <section aria-label="Error information" style={{ marginBottom: "1.5rem" }}>
          <pre
            aria-hidden="true"
            style={{ color: "var(--crt-green)", fontSize: "clamp(10px, 1.5vw, 14px)", overflowX: "hidden" }}
          >
{`╔═══════════════════════════════════════════╗
║  DRIVE A:\\  CRT RECOVERY TERMINAL  v1.89  ║
╚═══════════════════════════════════════════╝`}
          </pre>
          <p
            role="alert"
            aria-live="assertive"
            style={{ color: "var(--crt-amber)", margin: "0.5rem 0" }}
          >
            READ ERROR — SECTOR NOT FOUND
          </p>
          <p
            className="break-path"
            style={{ color: "var(--crt-bezel)", fontSize: "0.9em" }}
          >
            MISSING PATH:{" "}
            <span style={{ color: "var(--crt-amber)" }}>{currentPath}</span>
          </p>
        </section>

        {/* Fuzzy suggestion banner */}
        {fuzzy && (
          <section
            aria-label={`Suggested route: ${fuzzy.path}`}
            style={{
              border: "1px solid var(--crt-green)",
              padding: "0.6rem 1rem",
              marginBottom: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              alignItems: "center",
            }}
          >
            <span style={{ color: "var(--crt-bezel)" }}>
              {t("terminal.fuzzy_prefix")}
            </span>
            <button
              onClick={() => router.push(fuzzy.path)}
              style={{
                color: "var(--crt-green)",
                fontWeight: "bold",
                textDecoration: "underline",
              }}
              aria-label={`Navigate to ${fuzzy.path}`}
            >
              {fuzzy.path}
            </button>
            <span style={{ color: "var(--crt-bezel)" }}>
              — {t("terminal.fuzzy_mount")}
            </span>
          </section>
        )}

        {/* Unmistakable Home escape */}
        <div style={{ marginBottom: "1.5rem" }}>
          <a
            href="/"
            style={{
              display: "inline-block",
              border: "1px solid var(--crt-green)",
              color: "var(--crt-green)",
              padding: "0.4rem 1rem",
              textDecoration: "none",
              fontWeight: "bold",
            }}
            aria-label="Go to Home page"
          >
            {t("terminal.home")} /
          </a>
        </div>

        {/* DIR listing */}
        <section aria-label="Drive A directory listing" style={{ marginBottom: "1.5rem" }}>
          <p style={{ color: "var(--crt-bezel)", marginBottom: "0.5rem" }}>
            A:\&gt; DIR
          </p>
          <ul style={{ listStyle: "none", padding: 0 }} role="list">
            {[
              {
                name: t("terminal.recovery_log"),
                size: "4,096 B",
                action: () => setModal("recovery_log"),
                color: "var(--crt-amber)",
              },
              {
                name: t("terminal.repair"),
                size: "32,768 B",
                action: () => setModal("repair"),
                color: "var(--crt-amber)",
              },
              {
                name: t("terminal.guestbook"),
                size: "8,192 B",
                action: () => { playClick(); setModal("guestbook"); },
                color: "var(--crt-amber)",
              },
              ...(secretUnlocked
                ? [
                    {
                      name: t("terminal.secret"),
                      size: "[UNLOCKED]",
                      action: () => setModal("secret"),
                      color: "var(--crt-green)",
                    },
                  ]
                : []),
            ].map(({ name, size, action, color }) => (
              <li key={name}>
                <button
                  onClick={action}
                  style={{
                    color,
                    display: "grid",
                    gridTemplateColumns: "auto 1fr auto",
                    gap: "0 1rem",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.2rem 0",
                  }}
                  aria-label={`Open ${name}`}
                >
                  <span>{">"}</span>
                  <span>{name}</span>
                  <span style={{ color: "var(--crt-bezel)" }}>{size}</span>
                </button>
              </li>
            ))}
            {!secretUnlocked && (
              <li style={{ color: "var(--crt-bezel)", padding: "0.2rem 0" }}>
                {">"} {t("terminal.secret")}{" "}
                <span style={{ fontSize: "0.85em" }}>
                  {t("terminal.secret_hint")}
                </span>
              </li>
            )}
          </ul>
        </section>

        {/* Valid mount points */}
        <section aria-label="Valid mount points" style={{ marginBottom: "1.5rem" }}>
          <p style={{ color: "var(--crt-bezel)", marginBottom: "0.5rem" }}>
            VALID MOUNT POINTS:
          </p>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {[
              { path: "/", label: "HOME" },
              { path: "/archive", label: "ARCHIVE" },
              { path: "/status", label: "STATUS" },
              { path: "/about", label: "ABOUT" },
            ].map(({ path, label }) => (
              <li key={path}>
                <a
                  href={path}
                  style={{
                    color: "var(--crt-green)",
                    textDecoration: "none",
                    display: "block",
                    padding: "0.15rem 0",
                  }}
                >
                  CD {path.padEnd(10)} [{label}]
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Terminal command output */}
        {cmdOutput.length > 0 && (
          <section
            aria-label="Terminal output"
            aria-live="polite"
            style={{
              borderTop: "1px solid var(--crt-bezel)",
              paddingTop: "0.75rem",
              marginBottom: "1rem",
              maxHeight: "12rem",
              overflowY: "auto",
            }}
          >
            {cmdOutput.map((line, i) => (
              <p
                key={i}
                style={{
                  margin: "0.1rem 0",
                  color: line.startsWith("A:\\>")
                    ? "var(--crt-bezel)"
                    : "var(--crt-amber)",
                  fontSize: "0.9em",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {line}
              </p>
            ))}
          </section>
        )}

        {/* Command prompt input */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            borderTop: "1px solid var(--crt-bezel)",
            paddingTop: "0.75rem",
          }}
        >
          <span style={{ color: "var(--crt-bezel)", flexShrink: 0 }}>
            {t("terminal.prompt")}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command input"
            placeholder="Type HELP for commands"
            autoComplete="off"
            spellCheck={false}
            style={{
              flex: 1,
              minWidth: 0,
              background: "transparent",
              color: "var(--crt-amber)",
              border: "none",
              borderBottom: "1px solid var(--crt-amber)",
              outline: "none",
              fontFamily: "var(--font-mono)",
              fontSize: "inherit",
              padding: "0.1rem 0.3rem",
            }}
          />
          <button
            onClick={() => { handleCommand(cmdInput); setCmdInput(""); }}
            style={CTRL_BTN_STYLE}
            aria-label="Execute command"
          >
            [ENTER]
          </button>
        </div>
      </main>

      {/* ── MODALS ─────────────────────────────────────── */}
      {modal === "recovery_log" && <RecoveryLogPanel />}

      {modal === "guestbook" && (
        <GuestbookPanel
          onClose={closeModal}
          playClick={playClick}
          t={t}
        />
      )}

      {modal === "secret" && (
        <SecretFileModal onClose={closeModal} t={t} />
      )}

      {modal === "repair" && (
        <SectorRunnerGame
          onWin={() => router.push("/")}
          onExit={closeModal}
          playSfx={playGameSfx}
          t={t}
        />
      )}
    </div>
  );
}

/* ============================================================
   Shared style objects (avoid Tailwind for inline accuracy)
============================================================ */
const MODAL_STYLE: React.CSSProperties = {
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

const MODAL_INNER_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-mono)",
  color: "var(--crt-amber)",
  border: "1px solid var(--crt-bezel)",
  padding: "1.5rem",
  maxWidth: "60ch",
  width: "100%",
  background: "var(--crt-bg)",
};

const BTN_STYLE: React.CSSProperties = {
  display: "inline-block",
  marginTop: "1rem",
  color: "var(--crt-green)",
  border: "1px solid var(--crt-green)",
  padding: "0.3rem 0.75rem",
  cursor: "pointer",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  background: "transparent",
};

const CTRL_BTN_STYLE: React.CSSProperties = {
  color: "var(--crt-bezel)",
  border: "1px solid var(--crt-bezel)",
  padding: "0.15rem 0.5rem",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  background: "transparent",
  cursor: "pointer",
};
