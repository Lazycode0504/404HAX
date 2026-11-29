"use client";
// src/components/SectorRunnerGame.tsx
// Vector-inspired 2D parkour silhouette runner in late-1980s amber CRT palette.
// Preserves exact SectorRunnerProps contract from shared/contracts.ts.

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
   FILE 04-C PALETTE TOKENS (strictly 4 colors)
============================================================ */
const C_BG = "#1a1a16";
const C_AMBER = "#ffcf7b";
const C_BEZEL = "#666258";
const C_GREEN = "#9dff7a";

/* ============================================================
   PHYSICS & PROGRESSION CONSTANTS
============================================================ */
const CANVAS_W = 640;
const CANVAS_H = 220;
const GROUND_Y = 182;

const PLAYER_X = 76;
const STAND_W = 24;
const STAND_H = 44;
const SLIDE_W = 34;
const SLIDE_H = 20;

const GRAVITY = 0.72;
const JUMP_VEL = -12.6;
const SPEED_INIT = 4.9;
const SPEED_MAX = 7.4;
const OBSTACLES_TO_WIN = 14; // 12-15 randomized obstacles (~18-25s)

type ObstacleKind = "hurdle" | "overhead" | "vault" | "combo_low";
type RunnerPhase = "idle" | "running" | "dead" | "won";

interface Obstacle {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: ObstacleKind;
  passed: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface SkylineBlock {
  x: number;
  w: number;
  h: number;
  hasSpire: boolean;
}

interface EngineState {
  phase: RunnerPhase;
  playerY: number;
  playerVY: number;
  isGrounded: boolean;
  isSliding: boolean;
  jumpHeld: boolean;
  obstacles: Obstacle[];
  nextObstacleId: number;
  particles: Particle[];
  skyline: SkylineBlock[];
  score: number;
  speed: number;
  distancePx: number;
  glitchFrames: number;
  countdown: number | null;
}

interface HudSnapshot {
  phase: RunnerPhase;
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

function generateSkyline(): SkylineBlock[] {
  const blocks: SkylineBlock[] = [];
  let cursor = 0;
  const widths = [44, 62, 38, 76, 52, 68, 42, 58];
  const heights = [42, 74, 34, 86, 54, 66, 38, 78];
  let idx = 0;
  while (cursor < CANVAS_W + 240) {
    const w = widths[idx % widths.length];
    const h = heights[(idx * 3) % heights.length];
    blocks.push({
      x: cursor,
      w,
      h,
      hasSpire: idx % 3 === 1,
    });
    cursor += w + 10;
    idx += 1;
  }
  return blocks;
}

/**
 * Computes minimum safe horizontal spacing from current physics so every
 * procedurally randomized obstacle or combo remains 100% dodgeable.
 */
function computeFairGap(
  speed: number,
  prevKind: ObstacleKind | null,
  nextKind: ObstacleKind
): number {
  const airFrames = (2 * Math.abs(JUMP_VEL)) / GRAVITY; // ~35 frames
  const jumpSpan = speed * airFrames;

  // Quick combo: low hurdle -> overhead beam or vice versa needs landing + posture transition
  if (prevKind === "combo_low" && nextKind === "overhead") {
    return Math.max(195, jumpSpan * 0.92 + Math.random() * 55);
  }

  const baseGap = jumpSpan * 1.15;
  const variance = Math.random() * 145;
  const vaultExtra = prevKind === "vault" || nextKind === "vault" ? 45 : 0;
  return Math.round(baseGap + variance + vaultExtra);
}

function spawnRandomObstacle(
  id: number,
  x: number,
  prevKind: ObstacleKind | null
): Obstacle {
  const roll = Math.random();
  let kind: ObstacleKind;

  if (prevKind === "combo_low") {
    // Follow combo opener with an overhead beam to test Jump -> Lean Down flow
    kind = "overhead";
  } else if (roll < 0.34) {
    kind = "hurdle";
  } else if (roll < 0.68) {
    kind = "overhead";
  } else if (roll < 0.88) {
    kind = "vault";
  } else {
    kind = "combo_low";
  }

  if (kind === "overhead") {
    // Overhead beam / hanging data gate: leaves 25px clearance under beam for slide (SLIDE_H = 20)
    const clearance = 25;
    const h = 44;
    const w = 48 + Math.floor(Math.random() * 18);
    const y = GROUND_Y - clearance - h;
    return { id, x, y, w, h, kind, passed: false };
  }

  if (kind === "vault") {
    const h = 34 + Math.floor(Math.random() * 6);
    const w = 36 + Math.floor(Math.random() * 14);
    return { id, x, y: GROUND_Y - h, w, h, kind, passed: false };
  }

  // Low hurdle or combo_low
  const h = 23 + Math.floor(Math.random() * 6);
  const w = 18 + Math.floor(Math.random() * 8);
  return { id, x, y: GROUND_Y - h, w, h, kind, passed: false };
}

function createInitialEngine(phase: RunnerPhase): EngineState {
  const firstObs =
    phase === "running"
      ? [spawnRandomObstacle(1, CANVAS_W + 90, null)]
      : [];
  return {
    phase,
    playerY: GROUND_Y - STAND_H,
    playerVY: 0,
    isGrounded: true,
    isSliding: false,
    jumpHeld: false,
    obstacles: firstObs,
    nextObstacleId: 2,
    particles: [],
    skyline: generateSkyline(),
    score: 0,
    speed: SPEED_INIT,
    distancePx: 0,
    glitchFrames: 0,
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

function emitDust(engine: EngineState, x: number, y: number, count: number) {
  for (let i = 0; i < count; i++) {
    engine.particles.push({
      x: x + Math.random() * 10,
      y: y - Math.random() * 4,
      vx: -1.5 - Math.random() * 2.2,
      vy: -0.6 - Math.random() * 1.8,
      life: 1,
    });
  }
}

/* ============================================================
   VECTOR-INSPIRED ARTICULATED SILHOUETTE RENDERER
============================================================ */
function drawSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number
) {
  ctx.lineWidth = thickness;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawParkourRunner(
  ctx: CanvasRenderingContext2D,
  engine: EngineState
) {
  const { playerY, isGrounded, isSliding, distancePx, playerVY, phase } = engine;
  const color = phase === "won" ? C_GREEN : C_AMBER;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (isSliding && isGrounded) {
    // Low parkour slide / lean-down silhouette
    const ground = GROUND_Y;
    const hipX = PLAYER_X + 10;
    const hipY = ground - 7;
    const shoulderX = hipX - 8;
    const shoulderY = hipY - 7;

    // Head tucked forward-low
    ctx.beginPath();
    ctx.arc(shoulderX + 2, shoulderY - 5, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Forward-leaning / low crouch torso
    drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);
    // Extended lead leg + tucked trailing leg
    drawSegment(ctx, hipX, hipY, hipX + 14, ground - 4, 4.2);
    drawSegment(ctx, hipX + 14, ground - 4, hipX + 24, ground - 2, 3.6);
    drawSegment(ctx, hipX, hipY, hipX - 6, ground - 2, 4);
    // Trailing balance arm
    drawSegment(ctx, shoulderX, shoulderY, shoulderX - 9, ground - 4, 3);
    return;
  }

  if (!isGrounded) {
    // Athletic vault / jump silhouette
    const hipX = PLAYER_X + 11;
    const hipY = playerY + 24;
    const tilt = Math.max(-0.25, Math.min(0.35, 0.18 - playerVY * 0.02));
    const shoulderX = hipX + Math.sin(tilt) * 15;
    const shoulderY = hipY - Math.cos(tilt) * 15;

    // Head
    ctx.beginPath();
    ctx.arc(shoulderX + 2, shoulderY - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Torso
    drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);

    // Tucked lead knee + trailing jump leg
    const frontKneeX = hipX + 9;
    const frontKneeY = hipY - 2;
    drawSegment(ctx, hipX, hipY, frontKneeX, frontKneeY, 4.2);
    drawSegment(ctx, frontKneeX, frontKneeY, frontKneeX + 2, frontKneeY + 11, 3.6);

    const backKneeX = hipX - 7;
    const backKneeY = hipY + 7;
    drawSegment(ctx, hipX, hipY, backKneeX, backKneeY, 4.2);
    drawSegment(ctx, backKneeX, backKneeY, backKneeX - 5, backKneeY + 8, 3.6);

    // Arms poised for parkour landing
    drawSegment(ctx, shoulderX, shoulderY, shoulderX + 9, shoulderY + 3, 3);
    drawSegment(ctx, shoulderX, shoulderY, shoulderX - 7, shoulderY + 7, 3);
    return;
  }

  // Dynamic multi-frame sprinting silhouette
  const cycle = distancePx * 0.14;
  const bob = Math.abs(Math.sin(cycle)) * 2.2;
  const hipX = PLAYER_X + 11;
  const hipY = GROUND_Y - 19 - bob;
  const lean = 4.5;
  const shoulderX = hipX + lean;
  const shoulderY = hipY - 15;

  // Head with crisp forward athletic posture
  ctx.beginPath();
  ctx.arc(shoulderX + 2, shoulderY - 6, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);

  // Two-phase articulated legs
  for (let leg = 0; leg < 2; leg++) {
    const phaseAngle = cycle + leg * Math.PI;
    const swing = Math.sin(phaseAngle);
    const lift = Math.max(0, Math.cos(phaseAngle));

    const kneeX = hipX + swing * 8 + 2;
    const kneeY = hipY + 9 - lift * 3;
    const footX = kneeX + swing * 5 - (swing > 0 ? 1 : 4);
    const footY = Math.min(GROUND_Y - 1, kneeY + 10 - lift * 4);

    drawSegment(ctx, hipX, hipY, kneeX, kneeY, 4.2);
    drawSegment(ctx, kneeX, kneeY, footX, footY, 3.6);
  }

  // Counter-swinging arms
  for (let arm = 0; arm < 2; arm++) {
    const armAngle = cycle + (arm === 0 ? Math.PI : 0);
    const swing = Math.sin(armAngle);
    const elbowX = shoulderX + swing * 6 - 1;
    const elbowY = shoulderY + 7;
    const handX = elbowX + swing * 4 + 4;
    const handY = elbowY - 3 + Math.abs(swing) * 2;
    drawSegment(ctx, shoulderX, shoulderY, elbowX, elbowY, 3);
    drawSegment(ctx, elbowX, elbowY, handX, handY, 2.6);
  }
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: Obstacle) {
  const ox = Math.round(obs.x);
  const oy = Math.round(obs.y);

  if (obs.kind === "overhead") {
    // Hanging data-beam barrier with vertical support struts
    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(ox + 3, 0, 2, oy);
    ctx.fillRect(ox + obs.w - 5, 0, 2, oy);

    ctx.fillStyle = C_BG;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = C_AMBER;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    // Hazard diagonal / scan stripes along lower edge
    ctx.fillStyle = C_AMBER;
    ctx.fillRect(ox + 3, oy + obs.h - 7, obs.w - 6, 3);
    ctx.font = "bold 9px monospace";
    ctx.fillText("BEAM", ox + 6, oy + 18);
    return;
  }

  if (obs.kind === "vault") {
    // Tall double-width vault block
    ctx.fillStyle = C_BG;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = C_AMBER;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(ox + 4, oy + 5, obs.w - 8, 4);
    ctx.fillStyle = C_AMBER;
    ctx.font = "bold 9px monospace";
    ctx.fillText("BLK", ox + 6, oy + 23);
    return;
  }

  // Low hurdle / ground barrier
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(ox, oy, obs.w, obs.h);
  ctx.fillStyle = C_BG;
  ctx.fillRect(ox + 3, oy + 4, obs.w - 6, obs.h - 8);
  ctx.fillStyle = C_AMBER;
  ctx.fillRect(ox + 5, oy + 6, obs.w - 10, 3);
}

function renderScene(ctx: CanvasRenderingContext2D, engine: EngineState) {
  ctx.fillStyle = C_BG;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle glitch flash on collision
  if (engine.glitchFrames > 0) {
    ctx.fillStyle = C_BEZEL;
    ctx.fillRect(0, (engine.glitchFrames * 29) % (CANVAS_H - 12), CANVAS_W, 5);
  }

  // Parallax CRT skyline (#666258)
  const parallaxOffset = engine.distancePx * 0.25;
  ctx.strokeStyle = C_BEZEL;
  ctx.lineWidth = 1;
  for (const block of engine.skyline) {
    const loopW = CANVAS_W + 240;
    let bx = (block.x - parallaxOffset) % loopW;
    if (bx < -block.w) bx += loopW;
    const by = GROUND_Y - block.h;
    ctx.strokeRect(Math.round(bx) + 0.5, by + 0.5, block.w, block.h);
    if (block.hasSpire) {
      ctx.beginPath();
      ctx.moveTo(Math.round(bx + block.w / 2) + 0.5, by);
      ctx.lineTo(Math.round(bx + block.w / 2) + 0.5, by - 16);
      ctx.stroke();
    }
  }

  // Rooftop data-track horizon
  ctx.strokeStyle = C_AMBER;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 0.5);
  ctx.lineTo(CANVAS_W, GROUND_Y + 0.5);
  ctx.stroke();

  // Scrolling track ties
  ctx.fillStyle = C_BEZEL;
  const step = 28;
  const shift = Math.floor(engine.distancePx) % step;
  for (let x = -shift; x < CANVAS_W; x += step) {
    ctx.fillRect(x, GROUND_Y + 5, 12, 2);
  }

  // Kinetic dust particles
  ctx.fillStyle = C_AMBER;
  for (const p of engine.particles) {
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }

  // Obstacles
  for (const obs of engine.obstacles) {
    drawObstacle(ctx, obs);
  }

  // Articulated silhouette runner
  drawParkourRunner(ctx, engine);
}

export default function SectorRunnerGame({
  onWin,
  onExit,
  playSfx,
  t,
  paused = false,
}: SectorRunnerProps & { paused?: boolean }) {
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<EngineState>(createInitialEngine("idle"));
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  const onWinRef = useRef(onWin);
  const onExitRef = useRef(onExit);
  const playSfxRef = useRef(playSfx);

  useEffect(() => {
    onWinRef.current = onWin;
    onExitRef.current = onExit;
    playSfxRef.current = playSfx;
  }, [onWin, onExit, playSfx]);

  const [hud, setHud] = useState<HudSnapshot>({
    phase: "idle",
    score: 0,
    countdown: null,
  });

  const syncHud = useCallback(() => {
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
      renderScene(ctx, engineRef.current);
    }
  }, []);

  // Countdown redirect timer once 100% restored
  useEffect(() => {
    if (hud.phase !== "won" || hud.countdown === null) return;
    if (hud.countdown === 0) {
      onWinRef.current();
      return;
    }
    const timer = window.setTimeout(() => {
      const next = (engineRef.current.countdown ?? 1) - 1;
      engineRef.current.countdown = next;
      syncHud();
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [hud.phase, hud.countdown, syncHud]);

  const startOrRetry = useCallback(() => {
    engineRef.current = createInitialEngine("running");
    syncHud();
    drawNow();
  }, [drawNow, syncHud]);

  const triggerJump = useCallback(() => {
    const e = engineRef.current;
    if (e.phase === "idle" || e.phase === "dead") {
      startOrRetry();
      return;
    }
    if (e.phase !== "running") return;

    e.jumpHeld = true;
    if (e.isGrounded) {
      e.isSliding = false;
      e.isGrounded = false;
      e.playerY = GROUND_Y - STAND_H;
      e.playerVY = JUMP_VEL;
      emitDust(e, PLAYER_X + 6, GROUND_Y, 4);
      playSfxRef.current("jump");
    }
  }, [startOrRetry]);

  const releaseJump = useCallback(() => {
    const e = engineRef.current;
    e.jumpHeld = false;
    // Variable jump height: release early for snappy short hop
    if (!e.isGrounded && e.playerVY < -4.2) {
      e.playerVY *= 0.58;
    }
  }, []);

  const setSlide = useCallback((sliding: boolean) => {
    const e = engineRef.current;
    if (e.phase === "idle" && sliding) {
      startOrRetry();
      return;
    }
    if (e.phase !== "running") return;

    e.isSliding = sliding;
    if (sliding && e.isGrounded) {
      emitDust(e, PLAYER_X + 12, GROUND_Y, 2);
    }
  }, [startOrRetry]);

  const handleAutoRepair = useCallback(() => {
    const e = engineRef.current;
    e.phase = "won";
    e.score = OBSTACLES_TO_WIN;
    e.countdown = 3;
    playSfxRef.current("win");
    syncHud();
    drawNow();
  }, [drawNow, syncHud]);

  const handleStay = useCallback(() => {
    engineRef.current.countdown = null;
    syncHud();
    onExitRef.current();
  }, [syncHud]);

  // Strict controls: W / ArrowUp -> Jump, S / ArrowDown -> Lean Down / Slide
  useEffect(() => {
    if (paused) return;

    const isTextField = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTextField(event.target)) return;

      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
      }

      if (event.key === "w" || event.key === "W" || event.key === "ArrowUp") {
        if (!event.repeat) {
          triggerJump();
        }
        return;
      }

      if (event.key === "s" || event.key === "S" || event.key === "ArrowDown") {
        setSlide(true);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "w" || event.key === "W" || event.key === "ArrowUp") {
        releaseJump();
      } else if (event.key === "s" || event.key === "S" || event.key === "ArrowDown") {
        setSlide(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [paused, releaseJump, setSlide, triggerJump]);

  // Smooth 60fps delta-time loop
  useEffect(() => {
    drawNow();
    if (prefersReduced) return;

    const step = (ts: number) => {
      if (lastTsRef.current === 0) {
        lastTsRef.current = ts;
      }
      const dt = Math.min(Math.max((ts - lastTsRef.current) / 16.6667, 0.1), 2.4);
      lastTsRef.current = ts;

      const e = engineRef.current;

      if (!paused) {
        if (e.glitchFrames > 0) {
          e.glitchFrames = Math.max(0, e.glitchFrames - 1);
        }

        if (e.phase === "idle") {
          // Kinetic idle sprint preview along skyline
          e.distancePx += SPEED_INIT * 0.85 * dt;
        } else if (e.phase === "running") {
          // Vertical physics (faster drop if player holds S / ArrowDown mid-air)
          const activeGravity = e.isSliding && !e.isGrounded ? GRAVITY * 1.85 : GRAVITY;
          e.playerVY += activeGravity * dt;
          e.playerY += e.playerVY * dt;

          const activeH = e.isSliding ? SLIDE_H : STAND_H;
          if (e.playerY >= GROUND_Y - activeH) {
            e.playerY = GROUND_Y - activeH;
            e.playerVY = 0;
            e.isGrounded = true;
          } else {
            e.isGrounded = false;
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

          e.obstacles = e.obstacles.filter((obs) => obs.x + obs.w >= -40);

          // Procedural randomized spawner with dynamic fairness gap
          const lastObs = e.obstacles[e.obstacles.length - 1];
          if (!lastObs) {
            const first = spawnRandomObstacle(e.nextObstacleId, CANVAS_W + 40, null);
            e.obstacles.push(first);
            e.nextObstacleId += 1;
          } else {
            const candidate = spawnRandomObstacle(
              e.nextObstacleId,
              CANVAS_W + 40,
              lastObs.kind
            );
            const neededGap = computeFairGap(e.speed, lastObs.kind, candidate.kind);
            if (lastObs.x + lastObs.w <= CANVAS_W - neededGap) {
              e.obstacles.push(candidate);
              e.nextObstacleId += 1;
            }
          }

          // Update particles
          for (const p of e.particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= 0.06 * dt;
          }
          e.particles = e.particles.filter((p) => p.life > 0);

          // Forgiving parkour silhouette hitbox
          const boxW = e.isSliding && e.isGrounded ? SLIDE_W : STAND_W;
          const boxH = e.isSliding && e.isGrounded ? SLIDE_H : STAND_H;
          const boxY = e.isGrounded ? GROUND_Y - boxH : e.playerY;

          const hit = e.obstacles.some((obs) =>
            rectsOverlap(
              PLAYER_X + 4,
              boxY + 4,
              boxW - 8,
              boxH - 6,
              obs.x + 2,
              obs.y + 2,
              obs.w - 4,
              obs.h - 4
            )
          );

          if (hit) {
            e.phase = "dead";
            e.glitchFrames = 8;
            playSfxRef.current("hit");
            syncHud();
          } else if (e.score >= OBSTACLES_TO_WIN) {
            e.phase = "won";
            e.score = OBSTACLES_TO_WIN;
            e.countdown = 3;
            playSfxRef.current("win");
            syncHud();
          } else {
            syncHud();
          }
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
  }, [drawNow, paused, prefersReduced, syncHud]);

  const pct = Math.min(Math.round((hud.score / OBSTACLES_TO_WIN) * 100), 100);
  const filledBlocks = Math.round(pct / 10);
  const emptyBlocks = 10 - filledBlocks;
  const barText = `[${"█".repeat(filledBlocks)}${"-".repeat(emptyBlocks)}] ${pct}%`;

  return (
    <div style={{ width: "100%" }}>
      {/* Live ASCII Recovery Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${t("runner.progress_aria")} ${pct}%`}
        style={{
          color: C_GREEN,
          fontSize: "0.85rem",
          fontWeight: 700,
          marginBottom: "0.5rem",
          overflowWrap: "anywhere",
        }}
      >
        {t("runner.recovery_prefix")} {barText}
      </div>

      {/* Playable 1-Bit Amber Parkour Canvas */}
      <div
        style={{
          position: "relative",
          border: `1px solid ${C_BEZEL}`,
          borderRadius: 0,
          backgroundColor: C_BG,
        }}
      >
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onPointerDown={(event) => {
            event.preventDefault();
            triggerJump();
          }}
          onPointerUp={releaseJump}
          aria-label={t("runner.canvas_aria")}
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            aspectRatio: `${CANVAS_W} / ${CANVAS_H}`,
            imageRendering: "pixelated",
            cursor: "pointer",
            touchAction: "manipulation",
          }}
        />
      </div>

      {/* Status / Collision / Win Overlay Strip */}
      {hud.phase === "idle" && (
        <div
          style={{
            marginTop: "0.55rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span style={{ color: C_AMBER, fontSize: "0.82rem", fontWeight: 700 }}>
            {t("runner.idle_prompt")}
          </span>
          <button type="button" onClick={startOrRetry} style={AMBER_BTN_STYLE}>
            {t("runner.start_btn")}
          </button>
        </div>
      )}

      {hud.phase === "dead" && (
        <div
          role="alert"
          style={{
            marginTop: "0.55rem",
            border: `1px solid ${C_AMBER}`,
            borderRadius: 0,
            padding: "0.45rem 0.65rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span style={{ color: C_AMBER, fontSize: "0.82rem", fontWeight: 700 }}>
            {t("runner.impact")}
          </span>
          <button type="button" onClick={startOrRetry} style={AMBER_BTN_STYLE}>
            {t("runner.retry_btn")}
          </button>
        </div>
      )}

      {hud.phase === "won" && hud.countdown !== null && hud.countdown > 0 && (
        <div
          role="status"
          aria-live="polite"
          style={{
            marginTop: "0.55rem",
            border: `1px solid ${C_GREEN}`,
            borderRadius: 0,
            padding: "0.5rem 0.65rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span style={{ color: C_GREEN, fontSize: "0.85rem", fontWeight: 700 }}>
            {t("runner.win_prefix")} {hud.countdown}...
          </span>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button type="button" onClick={startOrRetry} style={GREEN_BTN_STYLE}>
              {t("runner.play_again")}
            </button>
            <button type="button" onClick={handleStay} style={GREEN_BTN_STYLE}>
              {t("runner.stay")}
            </button>
          </div>
        </div>
      )}

      {hud.phase === "won" && hud.countdown === null && (
        <div
          role="status"
          style={{
            marginTop: "0.55rem",
            border: `1px solid ${C_GREEN}`,
            borderRadius: 0,
            padding: "0.45rem 0.65rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <span style={{ color: C_GREEN, fontSize: "0.85rem", fontWeight: 700 }}>
            {t("runner.restored_stay")}
          </span>
          <button type="button" onClick={startOrRetry} style={GREEN_BTN_STYLE}>
            {t("runner.play_again")}
          </button>
        </div>
      )}

      {/* Reduced-Motion One-Click Recovery */}
      {prefersReduced && hud.phase !== "won" && (
        <div style={{ marginTop: "0.55rem" }}>
          <button
            type="button"
            onClick={handleAutoRepair}
            style={GREEN_BTN_STYLE}
            aria-label={t("runner.autorepair_aria")}
          >
            {t("runner.autorepair")}
          </button>
        </div>
      )}

      {/* Touch-Friendly Mobile / Thumb Controls (Holdable Lean Down) */}
      <div
        style={{
          marginTop: "0.65rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0.6rem",
        }}
      >
        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault();
            triggerJump();
          }}
          onPointerUp={releaseJump}
          onPointerCancel={releaseJump}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              triggerJump();
            }
          }}
          style={TOUCH_BTN_STYLE}
          aria-label={t("runner.jump_aria")}
        >
          {t("runner.jump_btn")}
        </button>

        <button
          type="button"
          onPointerDown={(event) => {
            event.preventDefault();
            setSlide(true);
          }}
          onPointerUp={() => setSlide(false)}
          onPointerLeave={() => setSlide(false)}
          onPointerCancel={() => setSlide(false)}
          style={TOUCH_BTN_STYLE}
          aria-label={t("runner.lean_aria")}
        >
          {t("runner.lean_btn")}
        </button>
      </div>
    </div>
  );
}

const AMBER_BTN_STYLE: React.CSSProperties = {
  border: `1px solid ${C_AMBER}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  color: C_AMBER,
  padding: "0.28rem 0.65rem",
  fontFamily: "inherit",
  fontSize: "0.82rem",
  fontWeight: 700,
  cursor: "pointer",
};

const GREEN_BTN_STYLE: React.CSSProperties = {
  border: `1px solid ${C_GREEN}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  color: C_GREEN,
  padding: "0.28rem 0.65rem",
  fontFamily: "inherit",
  fontSize: "0.82rem",
  fontWeight: 700,
  cursor: "pointer",
};

const TOUCH_BTN_STYLE: React.CSSProperties = {
  border: `1px solid ${C_AMBER}`,
  borderRadius: 0,
  backgroundColor: C_BG,
  color: C_AMBER,
  padding: "0.55rem 0.5rem",
  fontFamily: "inherit",
  fontSize: "0.85rem",
  fontWeight: 700,
  textAlign: "center",
  cursor: "pointer",
  userSelect: "none",
  touchAction: "manipulation",
};
