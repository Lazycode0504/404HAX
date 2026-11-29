"use client";
// src/components/SectorRunnerGame.tsx — REPAIR.EXE (2D 8-Bit Minigame)
// Member 2 component. Chrome Dino-style 1-bit amber <canvas> runner.
// DO NOT modify prop interface.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { SectorRunnerProps } from "@/lib/contracts";

export type { SectorRunnerProps };

/* ============================================================
   FILE 04-C PALETTE TOKENS (strictly 4 colors only)
============================================================ */
const C_BG = "#1a1a16";
const C_AMBER = "#ffcf7b";
const C_BEZEL = "#666258";
const C_GREEN = "#9dff7a";

/* ============================================================
   GAME CONSTANTS (~15-20s run across 12 obstacles)
============================================================ */
const CANVAS_W = 600;
const CANVAS_H = 160;
const GROUND_Y = CANVAS_H - 30;
const PLAYER_X = 56;
const PLAYER_W = 24;
const PLAYER_H = 26;
const DUCK_H = 14;
const GRAVITY = 0.62;
const JUMP_VEL = -10.8;
const SPEED_INIT = 4.4;
const SPEED_MAX = 6.8;
const OBSTACLES_TO_WIN = 12;

type ObstacleKind = "err_low" | "corrupt_low" | "spike_low" | "volt_mid";

interface Obstacle {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: ObstacleKind;
  label: string;
  passed: boolean;
}

type GamePhase = "idle" | "running" | "dead" | "won";

interface EngineState {
  phase: GamePhase;
  playerY: number;
  playerVY: number;
  isDucking: boolean;
  obstacles: Obstacle[];
  nextObstacleId: number;
  score: number;
  speed: number;
  distancePx: number;
  countdown: number | null;
}

interface HudState {
  phase: GamePhase;
  score: number;
  countdown: number | null;
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function createObstacle(id: number, x: number): Obstacle {
  const pool: ObstacleKind[] = ["err_low", "corrupt_low", "spike_low", "volt_mid"];
  const kind = pool[id % pool.length];

  if (kind === "volt_mid") {
    // Mid-height voltage hazard: duck under with ArrowDown or clear with well-timed jump
    const h = 18;
    const w = 34;
    const y = GROUND_Y - DUCK_H - h - 4;
    return { id, x, y, w, h, kind, label: "VOLT^", passed: false };
  }

  if (kind === "spike_low") {
    const h = 20;
    const w = 24;
    return { id, x, y: GROUND_Y - h, w, h, kind, label: "SPIKE", passed: false };
  }

  if (kind === "corrupt_low") {
    const h = 26;
    const w = 22;
    return { id, x, y: GROUND_Y - h, w, h, kind, label: "##BAD##", passed: false };
  }

  const h = 22;
  const w = 30;
  return { id, x, y: GROUND_Y - h, w, h, kind, label: "[ERR]", passed: false };
}

function createEngineState(phase: GamePhase): EngineState {
  return {
    phase,
    playerY: GROUND_Y - PLAYER_H,
    playerVY: 0,
    isDucking: false,
    obstacles: [createObstacle(1, CANVAS_W + 80)],
    nextObstacleId: 2,
    score: 0,
    speed: SPEED_INIT,
    distancePx: 0,
    countdown: null,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  y: number,
  isDucking: boolean,
  strideTick: number
) {
  const h = isDucking ? DUCK_H : PLAYER_H;
  // Pixel-art 5.25" floppy disk / read-write head sprite
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(PLAYER_X, Math.round(y), PLAYER_W, h);

  // Corner notch & shutter cutout in CRT charcoal
  ctx.fillStyle = C_BG;
  ctx.fillRect(PLAYER_X + PLAYER_W - 5, Math.round(y), 5, 4);
  ctx.fillRect(PLAYER_X + 4, Math.round(y) + 3, 12, isDucking ? 4 : 7);

  // Center spindle hub
  if (!isDucking) {
    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(PLAYER_X + 8, Math.round(y) + 13, 8, 6);
    ctx.fillStyle = C_BG;
    ctx.fillRect(PLAYER_X + 10, Math.round(y) + 15, 4, 2);
  }

  // Animated read/write tracks (feet)
  ctx.fillStyle = C_GREEN;
  if (strideTick % 2 === 0) {
    ctx.fillRect(PLAYER_X + 2, Math.round(y) + h - 3, 7, 3);
    ctx.fillRect(PLAYER_X + 15, Math.round(y) + h - 2, 7, 2);
  } else {
    ctx.fillRect(PLAYER_X + 2, Math.round(y) + h - 2, 7, 2);
    ctx.fillRect(PLAYER_X + 15, Math.round(y) + h - 3, 7, 3);
  }
}

function drawObstacleSprite(ctx: CanvasRenderingContext2D, obs: Obstacle) {
  const ox = Math.round(obs.x);
  const oy = Math.round(obs.y);

  if (obs.kind === "spike_low") {
    // 1-bit pixel voltage spikes
    ctx.fillStyle = C_AMBER;
    const spikeCount = 3;
    const sw = Math.floor(obs.w / spikeCount);
    for (let i = 0; i < spikeCount; i++) {
      const sx = ox + i * sw;
      ctx.beginPath();
      ctx.moveTo(sx, oy + obs.h);
      ctx.lineTo(sx + sw / 2, oy);
      ctx.lineTo(sx + sw, oy + obs.h);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (obs.kind === "volt_mid") {
    // Mid-height floating voltage bar + warning label
    ctx.fillStyle = C_BG;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = C_AMBER;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);
    ctx.fillStyle = C_AMBER;
    ctx.font = "bold 9px monospace";
    ctx.fillText("VOLT", ox + 4, oy + 12);
    return;
  }

  // Bad Sector [ERR] or Corrupted Block
  ctx.fillStyle = obs.kind === "corrupt_low" ? C_BEZEL : C_BG;
  ctx.fillRect(ox, oy, obs.w, obs.h);
  ctx.strokeStyle = C_AMBER;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

  ctx.fillStyle = C_AMBER;
  ctx.font = "bold 9px monospace";
  const text = obs.kind === "err_low" ? "ERR" : "BAD";
  ctx.fillText(text, ox + 4, oy + Math.floor(obs.h / 2) + 3);
}

function renderFrame(ctx: CanvasRenderingContext2D, engine: EngineState) {
  ctx.fillStyle = C_BG;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Data track horizon line
  ctx.strokeStyle = C_BEZEL;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 0.5);
  ctx.lineTo(CANVAS_W, GROUND_Y + 0.5);
  ctx.stroke();

  // Scrolling sector ticks along track
  ctx.fillStyle = C_BEZEL;
  const tickSpacing = 24;
  const offset = Math.floor(engine.distancePx) % tickSpacing;
  for (let x = -offset; x < CANVAS_W; x += tickSpacing) {
    ctx.fillRect(x, GROUND_Y + 4, 8, 2);
  }

  // Obstacles
  for (const obs of engine.obstacles) {
    drawObstacleSprite(ctx, obs);
  }

  // Player sprite
  const strideTick = Math.floor(engine.distancePx / 18);
  drawPlayerSprite(ctx, engine.playerY, engine.isDucking, strideTick);

  // Canvas-top 1-bit recovery bar
  const pct = Math.min(engine.score / OBSTACLES_TO_WIN, 1);
  ctx.fillStyle = C_BEZEL;
  ctx.fillRect(10, 8, CANVAS_W - 20, 6);
  ctx.fillStyle = C_GREEN;
  ctx.fillRect(10, 8, Math.round((CANVAS_W - 20) * pct), 6);
}

export default function SectorRunnerGame({
  onWin,
  onExit,
  playSfx,
  t,
}: SectorRunnerProps) {
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<EngineState>(createEngineState("idle"));
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);
  const exitBtnRef = useRef<HTMLButtonElement>(null);

  const onWinRef = useRef(onWin);
  const onExitRef = useRef(onExit);
  const playSfxRef = useRef(playSfx);

  useEffect(() => {
    onWinRef.current = onWin;
    onExitRef.current = onExit;
    playSfxRef.current = playSfx;
  }, [onWin, onExit, playSfx]);

  const [hud, setHud] = useState<HudState>({
    phase: "idle",
    score: 0,
    countdown: null,
  });

  useEffect(() => {
    exitBtnRef.current?.focus();
  }, []);

  const syncHudFromEngine = useCallback(() => {
    const e = engineRef.current;
    setHud((prev) => {
      if (
        prev.phase === e.phase &&
        prev.score === e.score &&
        prev.countdown === e.countdown
      ) {
        return prev;
      }
      return { phase: e.phase, score: e.score, countdown: e.countdown };
    });
  }, []);

  const drawNow = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) {
      renderFrame(ctx, engineRef.current);
    }
  }, []);

  // Draw initial idle frame
  useEffect(() => {
    drawNow();
  }, [drawNow]);

  // Countdown redirect loop once won
  useEffect(() => {
    if (hud.phase !== "won" || hud.countdown === null) return;
    if (hud.countdown === 0) {
      onWinRef.current();
      return;
    }
    const timer = window.setTimeout(() => {
      const next = (engineRef.current.countdown ?? 1) - 1;
      engineRef.current.countdown = next;
      syncHudFromEngine();
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [hud.phase, hud.countdown, syncHudFromEngine]);

  const startOrRetry = useCallback(() => {
    engineRef.current = createEngineState("running");
    syncHudFromEngine();
    drawNow();
  }, [drawNow, syncHudFromEngine]);

  const jump = useCallback(() => {
    const e = engineRef.current;
    if (e.phase === "idle" || e.phase === "dead") {
      startOrRetry();
      return;
    }
    if (e.phase !== "running") return;

    const currentHeight = e.isDucking ? DUCK_H : PLAYER_H;
    const onGround = e.playerY >= GROUND_Y - currentHeight - 1;
    if (onGround) {
      e.isDucking = false;
      e.playerY = GROUND_Y - PLAYER_H;
      e.playerVY = JUMP_VEL;
      playSfxRef.current("jump");
    }
  }, [startOrRetry]);

  const setDuck = useCallback((ducking: boolean) => {
    const e = engineRef.current;
    if (e.phase !== "running") return;
    if (e.isDucking === ducking) return;

    const oldH = e.isDucking ? DUCK_H : PLAYER_H;
    const newH = ducking ? DUCK_H : PLAYER_H;
    if (e.playerY >= GROUND_Y - oldH - 1) {
      e.playerY = GROUND_Y - newH;
    }
    e.isDucking = ducking;
  }, []);

  const handleAutoRepair = useCallback(() => {
    const e = engineRef.current;
    e.phase = "won";
    e.score = OBSTACLES_TO_WIN;
    e.countdown = 3;
    playSfxRef.current("win");
    syncHudFromEngine();
    drawNow();
  }, [drawNow, syncHudFromEngine]);

  const handleStayInTerminal = useCallback(() => {
    engineRef.current.countdown = null;
    syncHudFromEngine();
  }, [syncHudFromEngine]);

  // Keyboard controls (prevent scroll on Space/Arrow keys while active)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onExitRef.current();
        return;
      }
      if (event.key === " " || event.key === "ArrowUp") {
        event.preventDefault();
        if (!event.repeat) jump();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setDuck(true);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        setDuck(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [jump, setDuck]);

  // 60fps delta-time rAF loop
  useEffect(() => {
    if (prefersReduced) return;

    const step = (ts: number) => {
      if (lastTsRef.current === 0) {
        lastTsRef.current = ts;
      }
      const dt = Math.min(Math.max((ts - lastTsRef.current) / 16.6667, 0.1), 2.5);
      lastTsRef.current = ts;

      const e = engineRef.current;
      if (e.phase === "running") {
        const activeHeight = e.isDucking ? DUCK_H : PLAYER_H;
        e.playerVY += GRAVITY * dt;
        e.playerY += e.playerVY * dt;
        if (e.playerY >= GROUND_Y - activeHeight) {
          e.playerY = GROUND_Y - activeHeight;
          e.playerVY = 0;
        }

        e.speed = Math.min(
          SPEED_INIT + (e.score / OBSTACLES_TO_WIN) * (SPEED_MAX - SPEED_INIT),
          SPEED_MAX
        );
        const moveX = e.speed * dt;
        e.distancePx += moveX;

        for (const obs of e.obstacles) {
          obs.x -= moveX;
          if (!obs.passed && obs.x + obs.w < PLAYER_X) {
            obs.passed = true;
            e.score += 1;
          }
        }

        // Remove off-screen obstacles
        e.obstacles = e.obstacles.filter((obs) => obs.x + obs.w >= -20);

        // Spawn next obstacle with fair spacing (~1.2-1.6s cadence -> ~15-20s total)
        const last = e.obstacles[e.obstacles.length - 1];
        const minGap = 250 + (e.nextObstacleId % 3) * 45;
        if (!last || last.x < CANVAS_W - minGap) {
          e.obstacles.push(createObstacle(e.nextObstacleId, CANVAS_W + 40));
          e.nextObstacleId += 1;
        }

        // Collision check (4px forgiving hitbox margin)
        const hit = e.obstacles.some((obs) =>
          rectsOverlap(
            PLAYER_X + 4,
            e.playerY + 3,
            PLAYER_W - 8,
            activeHeight - 6,
            obs.x + 3,
            obs.y + 3,
            obs.w - 6,
            obs.h - 6
          )
        );

        if (hit) {
          e.phase = "dead";
          playSfxRef.current("hit");
          syncHudFromEngine();
        } else if (e.score >= OBSTACLES_TO_WIN) {
          e.phase = "won";
          e.score = OBSTACLES_TO_WIN;
          e.countdown = 3;
          playSfxRef.current("win");
          syncHudFromEngine();
        } else {
          syncHudFromEngine();
        }
      }

      drawNow();
      rafRef.current = window.requestAnimationFrame(step);
    };

    lastTsRef.current = 0;
    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [drawNow, prefersReduced, syncHudFromEngine]);

  const pct = Math.min(Math.round((hud.score / OBSTACLES_TO_WIN) * 100), 100);
  const filledBlocks = Math.round(pct / 10);
  const emptyBlocks = 10 - filledBlocks;
  const asciiBar = `[${"█".repeat(filledBlocks)}${"-".repeat(emptyBlocks)}] ${pct}%`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector-runner-title"
      style={OVERLAY_STYLE}
    >
      <div style={PANEL_STYLE}>
        {/* Header */}
        <div style={HEADER_STYLE}>
          <h2
            id="sector-runner-title"
            style={{
              margin: 0,
              fontSize: "0.95rem",
              fontWeight: 700,
              color: C_GREEN,
              overflowWrap: "anywhere",
            }}
          >
            {t("sector_runner.title")}
          </h2>
          <button
            ref={exitBtnRef}
            type="button"
            onClick={onExit}
            style={EXIT_BTN_STYLE}
            aria-label={t("sector_runner.exit_aria")}
          >
            {t("sector_runner.exit")}
          </button>
        </div>

        {/* Live ASCII Recovery Progress Bar */}
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${t("sector_runner.progress_aria")} ${pct}%`}
          style={{
            marginBottom: "0.6rem",
            color: C_GREEN,
            fontSize: "0.875rem",
            fontWeight: 700,
            overflowWrap: "anywhere",
          }}
        >
          {t("sector_runner.recovering")} {asciiBar}
        </div>

        {/* 1-Bit Amber Canvas */}
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={(event) => {
            event.preventDefault();
            jump();
          }}
          aria-label={t("sector_runner.canvas_aria")}
          style={{
            display: "block",
            width: "100%",
            maxWidth: `${CANVAS_W}px`,
            height: "auto",
            aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
            imageRendering: "pixelated",
            cursor: "pointer",
            border: `1px solid ${C_BEZEL}`,
            borderRadius: 0,
            touchAction: "manipulation",
          }}
        />

        {/* Reduced-Motion One-Click Recovery */}
        {prefersReduced && hud.phase !== "won" && (
          <div style={{ marginTop: "0.75rem" }}>
            <button
              type="button"
              onClick={handleAutoRepair}
              style={GREEN_BTN_STYLE}
              aria-label={t("sector_runner.autorepair_aria")}
            >
              {t("sector_runner.autorepair")}
            </button>
          </div>
        )}

        {/* Phase-Specific Prompts */}
        {hud.phase === "idle" && (
          <div
            style={{
              marginTop: "0.75rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <p style={{ margin: 0, color: C_AMBER, fontSize: "0.85rem" }}>
              {t("sector_runner.start_prompt")}
            </p>
            <button type="button" onClick={jump} style={AMBER_BTN_STYLE}>
              {t("sector_runner.start_btn")}
            </button>
          </div>
        )}

        {hud.phase === "dead" && (
          <div
            role="alert"
            style={{
              marginTop: "0.75rem",
              border: `1px solid ${C_AMBER}`,
              borderRadius: 0,
              padding: "0.5rem 0.75rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <span style={{ color: C_AMBER, fontWeight: 700, fontSize: "0.85rem" }}>
              {t("sector_runner.retry")}
            </span>
            <button type="button" onClick={jump} style={AMBER_BTN_STYLE}>
              {t("sector_runner.retry_btn")}
            </button>
          </div>
        )}

        {hud.phase === "won" && hud.countdown !== null && hud.countdown > 0 && (
          <div
            role="status"
            aria-live="polite"
            style={{
              marginTop: "0.75rem",
              border: `1px solid ${C_GREEN}`,
              borderRadius: 0,
              padding: "0.6rem 0.75rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <span style={{ color: C_GREEN, fontWeight: 700, fontSize: "0.85rem" }}>
              {t("sector_runner.win")} {hud.countdown}...
            </span>
            <button
              type="button"
              onClick={handleStayInTerminal}
              style={GREEN_BTN_STYLE}
              aria-label={t("sector_runner.stay_aria")}
            >
              {t("sector_runner.stay")}
            </button>
          </div>
        )}

        {hud.phase === "won" && hud.countdown === null && (
          <p
            role="status"
            style={{
              margin: "0.75rem 0 0",
              color: C_GREEN,
              fontWeight: 700,
              fontSize: "0.875rem",
            }}
          >
            {t("sector_runner.restored_stay")}
          </p>
        )}

        {/* Controls Footer (Desktop + Mobile Duck/Jump parity) */}
        <div
          style={{
            marginTop: "0.75rem",
            borderTop: `1px solid ${C_BEZEL}`,
            paddingTop: "0.55rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <p style={{ margin: 0, color: C_AMBER, fontSize: "0.8rem" }}>
            {t("game.jump")}
          </p>
          {hud.phase === "running" && (
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  jump();
                }}
                style={AMBER_BTN_STYLE}
              >
                {t("sector_runner.jump_btn")}
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDuck(true);
                }}
                onPointerUp={() => setDuck(false)}
                onPointerLeave={() => setDuck(false)}
                onPointerCancel={() => setDuck(false)}
                style={AMBER_BTN_STYLE}
              >
                {t("sector_runner.duck_btn")}
              </button>
            </div>
          )}
        </div>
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
  color: C_AMBER,
  backgroundColor: C_BG,
  border: `1px solid ${C_BEZEL}`,
  borderRadius: 0,
  padding: "1rem",
  maxWidth: "660px",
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
  borderBottom: `1px solid ${C_BEZEL}`,
  paddingBottom: "0.6rem",
  marginBottom: "0.75rem",
};

const EXIT_BTN_STYLE: React.CSSProperties = {
  color: C_AMBER,
  border: `1px solid ${C_AMBER}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  padding: "0.25rem 0.65rem",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  fontWeight: 700,
  cursor: "pointer",
};

const GREEN_BTN_STYLE: React.CSSProperties = {
  color: C_GREEN,
  border: `1px solid ${C_GREEN}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  padding: "0.3rem 0.7rem",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  fontWeight: 700,
  cursor: "pointer",
};

const AMBER_BTN_STYLE: React.CSSProperties = {
  color: C_AMBER,
  border: `1px solid ${C_AMBER}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  padding: "0.3rem 0.7rem",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  fontWeight: 700,
  cursor: "pointer",
};
