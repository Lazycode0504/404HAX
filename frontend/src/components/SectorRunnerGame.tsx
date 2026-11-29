"use client";
// src/components/SectorRunnerGame.tsx — REPAIR.EXE (Phase 4 Minigame)
// Member 2 component. Chrome Dino-style 1-bit amber <canvas> runner.
// DO NOT modify prop interface.

import {
  useEffect,
  useRef,
  useCallback,
  useState,
  useReducer,
} from "react";
import type { SectorRunnerProps } from "@/lib/contracts";

/* ============================================================
   DESIGN TOKENS (must only use these 4 colors)
============================================================ */
const C_BG     = "#1a1a16"; // CRT charcoal
const C_AMBER  = "#ffcf7b"; // primary text / player
const C_BEZEL  = "#666258"; // secondary / obstacles
const C_GREEN  = "#9dff7a"; // progress / win

/* ============================================================
   GAME CONSTANTS
============================================================ */
const CANVAS_W  = 600;
const CANVAS_H  = 160;
const GROUND_Y  = CANVAS_H - 32;
const PLAYER_X  = 60;
const PLAYER_W  = 24;
const PLAYER_H  = 28;
const GRAVITY   = 0.55;
const JUMP_VEL  = -11;
const DUCK_H    = 14;
const SPEED_INIT = 4.5;
const SPEED_MAX  = 8;
const OBSTACLES_TO_WIN = 12; // clearing 12 obstacles = 100%

type ObstacleKind = "low" | "mid";
interface Obstacle {
  x: number;
  w: number;
  h: number;
  kind: ObstacleKind;
  label: string;
}

type GamePhase = "idle" | "running" | "dead" | "won";

interface GameState {
  phase: GamePhase;
  playerY: number;
  playerVY: number;
  isDucking: boolean;
  obstacles: Obstacle[];
  score: number;      // obstacles cleared
  speed: number;
  frame: number;
  countdown: number | null; // win countdown seconds
}

type GameAction =
  | { type: "TICK"; dt: number }
  | { type: "JUMP" }
  | { type: "DUCK_START" }
  | { type: "DUCK_END" }
  | { type: "START" }
  | { type: "RETRY" }
  | { type: "WIN_TICK" }
  | { type: "CANCEL_WIN" };

function makeObstacle(x: number, speed: number): Obstacle {
  const kinds: ObstacleKind[] = ["low", "low", "mid"];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const labels = ["[ERR]", "BAD-SEC", "##FAULT##", "CORRUPT", "VOLT↑"];
  const label = labels[Math.floor(Math.random() * labels.length)];
  const w = kind === "mid" ? 18 : 14;
  const h = kind === "mid" ? 32 : 20;
  return { x, w, h, kind, label };
}

function initState(): GameState {
  return {
    phase: "idle",
    playerY: GROUND_Y - PLAYER_H,
    playerVY: 0,
    isDucking: false,
    obstacles: [makeObstacle(CANVAS_W + 100, SPEED_INIT)],
    score: 0,
    speed: SPEED_INIT,
    frame: 0,
    countdown: null,
  };
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START":
      return { ...initState(), phase: "running" };
    case "RETRY":
      return { ...initState(), phase: "running" };
    case "CANCEL_WIN":
      return { ...state, countdown: null, phase: "won" };

    case "JUMP": {
      if (state.phase !== "running") return state;
      const onGround = state.playerY >= GROUND_Y - PLAYER_H - 1;
      if (!onGround) return state;
      return { ...state, playerVY: JUMP_VEL, isDucking: false };
    }
    case "DUCK_START":
      return state.phase === "running" ? { ...state, isDucking: true } : state;
    case "DUCK_END":
      return { ...state, isDucking: false };

    case "WIN_TICK": {
      const cd = (state.countdown ?? 3) - 1;
      if (cd <= 0) return { ...state, countdown: 0 }; // triggers onWin
      return { ...state, countdown: cd };
    }

    case "TICK": {
      if (state.phase !== "running") return state;
      const { dt } = action;

      // Player physics
      let vy = state.playerVY + GRAVITY;
      let py = state.playerY + vy;
      if (py >= GROUND_Y - (state.isDucking ? DUCK_H : PLAYER_H)) {
        py = GROUND_Y - (state.isDucking ? DUCK_H : PLAYER_H);
        vy = 0;
      }

      // Speed ramp
      const speed = Math.min(
        SPEED_INIT + (state.score / OBSTACLES_TO_WIN) * (SPEED_MAX - SPEED_INIT),
        SPEED_MAX
      );

      // Move obstacles
      let obstacles = state.obstacles.map((o) => ({ ...o, x: o.x - speed * dt * 60 }));

      // Collision detection (with 4px margin)
      const ph = state.isDucking ? DUCK_H : PLAYER_H;
      const hit = obstacles.some((o) => {
        const oy = GROUND_Y - o.h;
        return rectsOverlap(PLAYER_X + 4, py + 4, PLAYER_W - 8, ph - 8, o.x + 4, oy + 4, o.w - 8, o.h - 8);
      });
      if (hit) {
        return { ...state, phase: "dead", playerY: py, playerVY: vy };
      }

      // Score cleared obstacles
      const before = obstacles.filter((o) => o.x + o.w < PLAYER_X).length;
      obstacles = obstacles.filter((o) => o.x + o.w >= PLAYER_X - 20);
      const score = state.score + before;

      // Spawn next obstacle
      const last = obstacles[obstacles.length - 1];
      const gap = 220 + Math.random() * 160;
      if (!last || last.x < CANVAS_W - gap) {
        obstacles = [...obstacles, makeObstacle(CANVAS_W + 60, speed)];
      }

      // Win?
      if (score >= OBSTACLES_TO_WIN) {
        return {
          ...state,
          phase: "won",
          score,
          playerY: py,
          playerVY: 0,
          obstacles,
          speed,
          frame: state.frame + 1,
          countdown: 3,
        };
      }

      return {
        ...state,
        playerY: py,
        playerVY: vy,
        obstacles,
        score,
        speed,
        frame: state.frame + 1,
        countdown: null,
      };
    }

    default:
      return state;
  }
}

/* ============================================================
   CANVAS RENDER (pure, no React, called every rAF)
============================================================ */
function renderFrame(ctx: CanvasRenderingContext2D, state: GameState) {
  const { playerY, isDucking, obstacles, score, frame } = state;

  // Background
  ctx.fillStyle = C_BG;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Ground line
  ctx.strokeStyle = C_BEZEL;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(CANVAS_W, GROUND_Y);
  ctx.stroke();

  // Ground tick marks (animated)
  ctx.fillStyle = C_BEZEL;
  for (let i = 0; i < CANVAS_W; i += 20) {
    const shift = (frame * 3) % 20;
    ctx.fillRect(i - shift, GROUND_Y + 2, 8, 2);
  }

  // Player (pixel-art read-write head / floppy sprite)
  const ph = isDucking ? DUCK_H : PLAYER_H;
  const py = playerY;
  ctx.fillStyle = C_AMBER;
  // Body
  ctx.fillRect(PLAYER_X, py, PLAYER_W, ph);
  // Eye slot
  ctx.fillStyle = C_BG;
  ctx.fillRect(PLAYER_X + 4, py + 4, 10, 4);
  // Foot blink
  if (frame % 10 < 5) {
    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(PLAYER_X, py + ph - 4, 10, 4);
    ctx.fillRect(PLAYER_X + 14, py + ph - 4, 10, 4);
  }

  // Obstacles
  ctx.font = "bold 10px monospace";
  obstacles.forEach((o) => {
    const oy = GROUND_Y - o.h;
    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(o.x, oy, o.w, o.h);
    ctx.fillStyle = C_AMBER;
    // Render short label rotated into the block
    ctx.save();
    ctx.translate(o.x + o.w / 2, oy + o.h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(o.label.slice(0, 5), -18, 4);
    ctx.restore();
  });

  // Progress bar (top of canvas)
  const pct = Math.min(score / OBSTACLES_TO_WIN, 1);
  const BAR_W = CANVAS_W - 20;
  ctx.fillStyle = C_BEZEL;
  ctx.fillRect(10, 8, BAR_W, 10);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(10, 8, BAR_W * pct, 10);
}

/* ============================================================
   COMPONENT
============================================================ */
export default function SectorRunnerGame({
  onWin,
  onExit,
  playSfx,
  t,
}: SectorRunnerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, dispatch] = useReducer(reducer, undefined, initState);
  const stateRef = useRef(state);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Win countdown ticker
  useEffect(() => {
    if (state.phase === "won" && state.countdown !== null && state.countdown > 0) {
      const id = setTimeout(() => dispatch({ type: "WIN_TICK" }), 1000);
      return () => clearTimeout(id);
    }
    if (state.phase === "won" && state.countdown === 0) {
      playSfx("win");
      onWin();
    }
  }, [state.phase, state.countdown, onWin, playSfx]);

  // SFX triggers
  const prevPhaseRef = useRef<GamePhase>("idle");
  useEffect(() => {
    if (state.phase === "dead" && prevPhaseRef.current === "running") {
      playSfx("hit");
    }
    prevPhaseRef.current = state.phase;
  }, [state.phase, playSfx]);

  // Input handlers
  const jump = useCallback(() => {
    if (state.phase === "idle") { dispatch({ type: "START" }); return; }
    if (state.phase === "dead") { dispatch({ type: "RETRY" }); return; }
    dispatch({ type: "JUMP" });
    if (state.phase === "running") playSfx("jump");
  }, [state.phase, playSfx]);

  const duckStart = useCallback(() => dispatch({ type: "DUCK_START" }), []);
  const duckEnd   = useCallback(() => dispatch({ type: "DUCK_END" }), []);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); jump(); }
      if (e.key === "ArrowDown") { e.preventDefault(); duckStart(); }
      if (e.key === "Escape") { onExit(); }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") duckEnd();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [jump, duckStart, duckEnd, onExit]);

  // Game loop
  useEffect(() => {
    if (prefersReduced) return; // No rAF when reduced-motion

    const loop = (ts: number) => {
      const dt = Math.min((ts - lastRef.current) / 16.67, 3); // cap at 3x frame
      lastRef.current = ts;
      dispatch({ type: "TICK", dt });

      const ctx = canvasRef.current?.getContext("2d");
      if (ctx) renderFrame(ctx, stateRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame((ts) => {
      lastRef.current = ts;
      rafRef.current = requestAnimationFrame(loop);
    });

    return () => cancelAnimationFrame(rafRef.current);
  }, [prefersReduced]);

  // Static render for reduced-motion (no animation loop)
  useEffect(() => {
    if (!prefersReduced) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) renderFrame(ctx, state);
  }, [prefersReduced, state]);

  const pct = Math.min(Math.round((state.score / OBSTACLES_TO_WIN) * 100), 100);
  const barFilled = Math.round(pct / 10);
  const barEmpty  = 10 - barFilled;
  const progressBar = `[${"█".repeat(barFilled)}${"─".repeat(barEmpty)}] ${pct}%`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="REPAIR.EXE — Sector Runner Minigame"
      style={OVERLAY}
    >
      <div style={PANEL}>
        {/* Header row */}
        <div style={PANEL_HEADER}>
          <span style={{ color: "var(--crt-green)" }}>A:\&gt; RUN REPAIR.EXE</span>
          <button onClick={onExit} style={BTN_BEZEL} aria-label="Exit game">
            {t("sector_runner.exit")}
          </button>
        </div>

        {/* Progress bar (accessible text) */}
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Boot sector recovery: ${pct} percent`}
          style={{ marginBottom: "0.5rem", color: "var(--crt-green)", letterSpacing: "0.03em" }}
        >
          {t("sector_runner.recovering")} {progressBar}
        </div>

        {/* Canvas */}
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={jump}
          aria-label="Game canvas — click or press Space/ArrowUp to jump"
          style={{
            display: "block",
            width: "100%",
            maxWidth: `${CANVAS_W}px`,
            imageRendering: "pixelated",
            cursor: "pointer",
            border: "1px solid var(--crt-bezel)",
          }}
        />

        {/* Reduced-motion auto-repair */}
        {prefersReduced && state.phase !== "won" && (
          <div style={{ marginTop: "0.75rem" }}>
            <button
              onClick={() => {
                for (let i = 0; i < OBSTACLES_TO_WIN; i++) dispatch({ type: "TICK", dt: 1 });
              }}
              style={BTN_GREEN}
              aria-label="Auto-repair sector without animation"
            >
              {t("sector_runner.autorepair")}
            </button>
          </div>
        )}

        {/* Game state overlays */}
        {state.phase === "idle" && (
          <p style={{ marginTop: "0.5rem", color: "var(--crt-bezel)" }}>
            {t("game.jump")}
          </p>
        )}

        {state.phase === "dead" && (
          <p
            role="alert"
            style={{ marginTop: "0.5rem", color: "var(--crt-amber)" }}
          >
            {t("sector_runner.retry")}
          </p>
        )}

        {state.phase === "won" && state.countdown !== null && state.countdown > 0 && (
          <div style={{ marginTop: "0.75rem" }}>
            <p
              role="status"
              aria-live="polite"
              style={{ color: "var(--crt-green)" }}
            >
              {t("sector_runner.win")} {state.countdown}...
            </p>
            <button
              onClick={() => dispatch({ type: "CANCEL_WIN" })}
              style={BTN_BEZEL}
              aria-label="Stay in terminal instead of redirecting"
            >
              {t("sector_runner.stay")}
            </button>
          </div>
        )}

        {state.phase === "won" && state.countdown === null && (
          <p role="status" style={{ marginTop: "0.5rem", color: "var(--crt-green)" }}>
            BOOT SECTOR RESTORED. ✓
          </p>
        )}

        {/* Controls hint */}
        {state.phase === "running" && (
          <p style={{ marginTop: "0.5rem", color: "var(--crt-bezel)", fontSize: "0.85em" }}>
            {t("game.jump")}
          </p>
        )}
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
  maxWidth: "680px",
  width: "100%",
  background: "var(--crt-bg)",
};

const PANEL_HEADER: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "0.5rem",
  marginBottom: "0.75rem",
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

const BTN_BEZEL: React.CSSProperties = {
  color: "var(--crt-bezel)",
  border: "1px solid var(--crt-bezel)",
  padding: "0.25rem 0.75rem",
  background: "transparent",
  fontFamily: "var(--font-mono)",
  fontSize: "inherit",
  cursor: "pointer",
};
