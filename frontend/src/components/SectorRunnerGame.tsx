"use client";
// src/components/SectorRunnerGame.tsx
// Multi-level 2D Vector-inspired parkour runner on HTML5 <canvas>.
// Level 1: Night Amber CRT + randomized static hazards
// Level 2: Smooth transition to Morning Daylight White + vertical, horizontal, and circular moving hazards
// Level 3+: Dusk/Overdrive + diagonal/wave, stacked split gate, phasing block hazards + repeatable fair difficulty loop

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { SectorRunnerProps } from "@/lib/contracts";
import { getThemeForLevel, M2_THEMES, type M2ThemeId } from "@/lib/m2Themes";

export type { SectorRunnerProps };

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
const SPEED_MAX = 7.25;
const SPEED_CAP = 8.45;
const WIN_COUNTDOWN_SECONDS = 10;

const GATE_W = 56;
const GATE_H = 92;
const THEME_TRANSITION_MS = 1400;

type StaticKind = "hurdle" | "overhead" | "vault" | "combo_low";
type DynamicKind =
  | "vertical_mover"
  | "horizontal_mover"
  | "orbit_hazard"
  | "wave_mover"
  | "split_gate"
  | "phasing_block";
type ObstacleKind = StaticKind | DynamicKind;
type RunnerPhase = "idle" | "running" | "dead" | "won";

interface Obstacle {
  id: number;
  baseX: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: ObstacleKind;
  passed: boolean;
  age: number;
  phaseOffset: number;
  // Kinematic parameters for moving hazards
  anchorY: number;
  ampY: number;
  ampX: number;
  freq: number;
  orbitRadius: number;
  solidActive: boolean;
}

interface WinningGate {
  x: number;
  y: number;
  w: number;
  h: number;
  entered: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  isAccent?: boolean;
}

interface SkylineBlock {
  x: number;
  w: number;
  h: number;
  hasSpire: boolean;
}

interface EngineState {
  level: number;
  targetObstacles: number;
  phase: RunnerPhase;
  playerY: number;
  playerVY: number;
  isGrounded: boolean;
  isSliding: boolean;
  jumpHeld: boolean;
  obstacles: Obstacle[];
  spawnedCount: number;
  nextObstacleId: number;
  gate: WinningGate | null;
  portalFlashFrames: number;
  particles: Particle[];
  skyline: SkylineBlock[];
  score: number;
  speed: number;
  distancePx: number;
  glitchFrames: number;
  countdown: number | null;
}

interface HudSnapshot {
  level: number;
  targetObstacles: number;
  phase: RunnerPhase;
  score: number;
  gateActive: boolean;
  countdown: number | null;
}

type Rgb = [number, number, number];

interface CanvasColorsRgb {
  bg: Rgb;
  text: Rgb;
  muted: Rgb;
  accent: Rgb;
  accentText: Rgb;
  sunAccent: Rgb;
}

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "");
  const n = Number.parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toCanvasRgb(themeId: M2ThemeId): CanvasColorsRgb {
  const p = M2_THEMES[themeId];
  return {
    bg: hexToRgb(p.surfaceSolid),
    text: hexToRgb(p.text),
    muted: hexToRgb(p.muted),
    accent: hexToRgb(p.accent),
    accentText: hexToRgb(p.accentText),
    sunAccent: hexToRgb(p.sunAccent),
  };
}

function mixColor(a: Rgb, b: Rgb, t: number, alpha = 1): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return alpha >= 0.999 ? `rgb(${r}, ${g}, ${bl})` : `rgba(${r}, ${g}, ${bl}, ${alpha})`;
}

function lerpRgbTuple(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

interface ActiveCanvasColors {
  bg: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  accentMid: string;
  accentText: string;
  sun: string;
  sunSoft: string;
  textSoft: string;
  mutedSoft: string;
}

function getTargetCountForLevel(level: number): number {
  if (level <= 1) return 13;
  if (level === 2) return 14;
  return 15;
}

function getLevelSpeedBounds(level: number): { min: number; max: number } {
  const tierBoost = Math.min(Math.max(0, level - 1) * 0.42, 1.25);
  return {
    min: SPEED_INIT + tierBoost,
    max: Math.min(SPEED_MAX + tierBoost, SPEED_CAP),
  };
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

function computeFairGap(
  speed: number,
  prev: Obstacle | null,
  nextKind: ObstacleKind,
  level: number
): number {
  const airFrames = (2 * Math.abs(JUMP_VEL)) / GRAVITY;
  const jumpSpan = speed * airFrames;

  const prevMotionPad =
    prev && (prev.kind === "horizontal_mover" || prev.kind === "orbit_hazard" || prev.kind === "wave_mover")
      ? 48
      : 0;
  const nextMotionPad =
    nextKind === "horizontal_mover" || nextKind === "orbit_hazard" || nextKind === "wave_mover"
      ? 48
      : 0;

  if (prev?.kind === "combo_low" && nextKind === "overhead") {
    return Math.max(200, jumpSpan * 0.94 + Math.random() * 55);
  }

  const tightLevelFactor = level >= 3 ? 1.08 : 1.15;
  const baseGap = jumpSpan * tightLevelFactor;
  const variance = Math.random() * 125;
  const vaultExtra = prev?.kind === "vault" || nextKind === "vault" ? 42 : 0;

  return Math.round(baseGap + variance + vaultExtra + prevMotionPad + nextMotionPad);
}

function pickKindForLevel(level: number, prevKind: ObstacleKind | null): ObstacleKind {
  if (prevKind === "combo_low") return "overhead";
  const r = Math.random();

  if (level <= 1) {
    if (r < 0.34) return "hurdle";
    if (r < 0.68) return "overhead";
    if (r < 0.88) return "vault";
    return "combo_low";
  }

  if (level === 2) {
    // Showcase vertical, horizontal, and circular orbiting obstacles heavily in Level 2
    if (r < 0.28) return "vertical_mover";
    if (r < 0.54) return "horizontal_mover";
    if (r < 0.80) return "orbit_hazard";
    if (r < 0.90) return "overhead";
    return "vault";
  }

  // Level 3+: Add diagonal wave, stacked split gate, and phasing block to moving pool
  if (r < 0.19) return "wave_mover";
  if (r < 0.38) return "split_gate";
  if (r < 0.56) return "phasing_block";
  if (r < 0.71) return "orbit_hazard";
  if (r < 0.84) return "vertical_mover";
  return "horizontal_mover";
}

function buildObstacle(
  id: number,
  spawnX: number,
  prevKind: ObstacleKind | null,
  level: number
): Obstacle {
  const kind = pickKindForLevel(level, prevKind);
  const phaseOffset = Math.random() * Math.PI * 2;
  const base: Omit<Obstacle, "w" | "h" | "y" | "anchorY" | "ampY" | "ampX" | "freq" | "orbitRadius"> = {
    id,
    baseX: spawnX,
    x: spawnX,
    kind,
    passed: false,
    age: 0,
    phaseOffset,
    solidActive: true,
  };

  switch (kind) {
    case "overhead": {
      const clearance = 26;
      const h = 44;
      const w = 48 + Math.floor(Math.random() * 18);
      const y = GROUND_Y - clearance - h;
      return { ...base, w, h, y, anchorY: y, ampY: 0, ampX: 0, freq: 0, orbitRadius: 0 };
    }
    case "vault": {
      const h = 34 + Math.floor(Math.random() * 6);
      const w = 36 + Math.floor(Math.random() * 14);
      const y = GROUND_Y - h;
      return { ...base, w, h, y, anchorY: y, ampY: 0, ampX: 0, freq: 0, orbitRadius: 0 };
    }
    case "hurdle":
    case "combo_low": {
      const h = 23 + Math.floor(Math.random() * 6);
      const w = 18 + Math.floor(Math.random() * 8);
      const y = GROUND_Y - h;
      return { ...base, w, h, y, anchorY: y, ampY: 0, ampX: 0, freq: 0, orbitRadius: 0 };
    }
    case "vertical_mover": {
      const w = 26;
      const h = 26;
      const anchorY = GROUND_Y - 54;
      return {
        ...base,
        w,
        h,
        y: anchorY,
        anchorY,
        ampY: 27,
        ampX: 0,
        freq: 0.068,
        orbitRadius: 0,
      };
    }
    case "horizontal_mover": {
      const w = 24;
      const h = 28;
      const y = GROUND_Y - h;
      return {
        ...base,
        w,
        h,
        y,
        anchorY: y,
        ampY: 0,
        ampX: 28,
        freq: 0.078,
        orbitRadius: 0,
      };
    }
    case "orbit_hazard": {
      const w = 18;
      const h = 18;
      const anchorY = GROUND_Y - 46;
      const orbitRadius = 24;
      return {
        ...base,
        w,
        h,
        y: anchorY,
        anchorY,
        ampY: 0,
        ampX: 0,
        freq: 0.064,
        orbitRadius,
      };
    }
    case "wave_mover": {
      const w = 24;
      const h = 22;
      const anchorY = GROUND_Y - 48;
      return {
        ...base,
        w,
        h,
        y: anchorY,
        anchorY,
        ampY: 26,
        ampX: 22,
        freq: 0.072,
        orbitRadius: 0,
      };
    }
    case "split_gate": {
      // Stacked gate leaving 27px ground slot: forces [S / ↓] Lean Down (SLIDE_H = 20)
      const clearance = 27;
      const h = 76;
      const w = 52;
      const y = GROUND_Y - clearance - h;
      return { ...base, w, h, y, anchorY: y, ampY: 0, ampX: 0, freq: 0, orbitRadius: 0 };
    }
    case "phasing_block": {
      const w = 30;
      const h = 34;
      const y = GROUND_Y - h;
      return {
        ...base,
        w,
        h,
        y,
        anchorY: y,
        ampY: 0,
        ampX: 0,
        freq: 0.07,
        orbitRadius: 0,
      };
    }
  }
}

function updateObstacleKinematics(obs: Obstacle, moveX: number, dt: number) {
  obs.baseX -= moveX;
  obs.age += dt;
  const phase = obs.age * obs.freq + obs.phaseOffset;

  switch (obs.kind) {
    case "vertical_mover": {
      obs.x = obs.baseX;
      obs.y = obs.anchorY + Math.sin(phase) * obs.ampY;
      obs.solidActive = true;
      break;
    }
    case "horizontal_mover": {
      obs.x = obs.baseX + Math.sin(phase) * obs.ampX;
      obs.y = obs.anchorY;
      obs.solidActive = true;
      break;
    }
    case "orbit_hazard": {
      obs.x = obs.baseX + Math.cos(phase) * obs.orbitRadius - obs.w / 2;
      obs.y = obs.anchorY + Math.sin(phase) * obs.orbitRadius - obs.h / 2;
      obs.solidActive = true;
      break;
    }
    case "wave_mover": {
      obs.x = obs.baseX + Math.cos(phase) * obs.ampX;
      obs.y = obs.anchorY + Math.sin(phase) * obs.ampY;
      obs.solidActive = true;
      break;
    }
    case "phasing_block": {
      obs.x = obs.baseX;
      obs.y = obs.anchorY;
      obs.solidActive = Math.sin(phase) >= -0.2;
      break;
    }
    default: {
      obs.x = obs.baseX;
      obs.solidActive = true;
      break;
    }
  }
}

function createInitialEngine(phase: RunnerPhase, level: number): EngineState {
  const safeLevel = Math.max(1, level);
  const { min } = getLevelSpeedBounds(safeLevel);
  const targetObstacles = getTargetCountForLevel(safeLevel);
  const firstObs =
    phase === "running"
      ? [buildObstacle(1, CANVAS_W + 90, null, safeLevel)]
      : [];

  return {
    level: safeLevel,
    targetObstacles,
    phase,
    playerY: GROUND_Y - STAND_H,
    playerVY: 0,
    isGrounded: true,
    isSliding: false,
    jumpHeld: false,
    obstacles: firstObs,
    spawnedCount: phase === "running" ? 1 : 0,
    nextObstacleId: 2,
    gate: null,
    portalFlashFrames: 0,
    particles: [],
    skyline: generateSkyline(),
    score: 0,
    speed: min,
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

function circleRectOverlap(
  cx: number,
  cy: number,
  cr: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function checkObstacleCollision(
  playerBoxX: number,
  playerBoxY: number,
  playerBoxW: number,
  playerBoxH: number,
  obs: Obstacle
): boolean {
  if (!obs.solidActive) return false;

  if (obs.kind === "orbit_hazard" || obs.kind === "wave_mover") {
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    const r = Math.min(obs.w, obs.h) * 0.42;
    return circleRectOverlap(cx, cy, r, playerBoxX, playerBoxY, playerBoxW, playerBoxH);
  }

  return rectsOverlap(
    playerBoxX,
    playerBoxY,
    playerBoxW,
    playerBoxH,
    obs.x + 2,
    obs.y + 2,
    obs.w - 4,
    obs.h - 4
  );
}

function emitDust(
  engine: EngineState,
  x: number,
  y: number,
  count: number,
  isAccent = false
) {
  for (let i = 0; i < count; i++) {
    engine.particles.push({
      x: x + Math.random() * 12,
      y: y - Math.random() * 8,
      vx: -1.5 - Math.random() * 2.4,
      vy: -0.6 - Math.random() * 2.1,
      life: 1,
      isAccent,
    });
  }
}

/* ============================================================
   ARTICULATED VECTOR SILHOUETTE, MOVING OBSTACLES & GATE RENDERER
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
  engine: EngineState,
  colors: ActiveCanvasColors
) {
  const { playerY, isGrounded, isSliding, distancePx, playerVY, phase } = engine;
  const color = phase === "won" ? colors.accent : colors.text;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  if (isSliding && isGrounded) {
    const ground = GROUND_Y;
    const hipX = PLAYER_X + 10;
    const hipY = ground - 7;
    const shoulderX = hipX - 8;
    const shoulderY = hipY - 7;

    ctx.beginPath();
    ctx.arc(shoulderX + 2, shoulderY - 5, 4.2, 0, Math.PI * 2);
    ctx.fill();

    drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);
    drawSegment(ctx, hipX, hipY, hipX + 14, ground - 4, 4.2);
    drawSegment(ctx, hipX + 14, ground - 4, hipX + 24, ground - 2, 3.6);
    drawSegment(ctx, hipX, hipY, hipX - 6, ground - 2, 4);
    drawSegment(ctx, shoulderX, shoulderY, shoulderX - 9, ground - 4, 3);
    return;
  }

  if (!isGrounded) {
    const hipX = PLAYER_X + 11;
    const hipY = playerY + 24;
    const tilt = Math.max(-0.25, Math.min(0.35, 0.18 - playerVY * 0.02));
    const shoulderX = hipX + Math.sin(tilt) * 15;
    const shoulderY = hipY - Math.cos(tilt) * 15;

    ctx.beginPath();
    ctx.arc(shoulderX + 2, shoulderY - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();

    drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);

    const frontKneeX = hipX + 9;
    const frontKneeY = hipY - 2;
    drawSegment(ctx, hipX, hipY, frontKneeX, frontKneeY, 4.2);
    drawSegment(ctx, frontKneeX, frontKneeY, frontKneeX + 2, frontKneeY + 11, 3.6);

    const backKneeX = hipX - 7;
    const backKneeY = hipY + 7;
    drawSegment(ctx, hipX, hipY, backKneeX, backKneeY, 4.2);
    drawSegment(ctx, backKneeX, backKneeY, backKneeX - 5, backKneeY + 8, 3.6);

    drawSegment(ctx, shoulderX, shoulderY, shoulderX + 9, shoulderY + 3, 3);
    drawSegment(ctx, shoulderX, shoulderY, shoulderX - 7, shoulderY + 7, 3);
    return;
  }

  const cycle = distancePx * 0.14;
  const bob = Math.abs(Math.sin(cycle)) * 2.2;
  const hipX = PLAYER_X + 11;
  const hipY = GROUND_Y - 19 - bob;
  const lean = 4.5;
  const shoulderX = hipX + lean;
  const shoulderY = hipY - 15;

  ctx.beginPath();
  ctx.arc(shoulderX + 2, shoulderY - 6, 4.5, 0, Math.PI * 2);
  ctx.fill();

  drawSegment(ctx, hipX, hipY, shoulderX, shoulderY, 5.5);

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

function drawObstacle(
  ctx: CanvasRenderingContext2D,
  obs: Obstacle,
  colors: ActiveCanvasColors
) {
  const ox = Math.round(obs.x);
  const oy = Math.round(obs.y);
  const bx = Math.round(obs.baseX);

  if (obs.kind === "overhead") {
    ctx.fillStyle = colors.muted;
    ctx.fillRect(ox + 3, 0, 2, oy);
    ctx.fillRect(ox + obs.w - 5, 0, 2, oy);

    ctx.fillStyle = colors.bg;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    ctx.fillStyle = colors.sun;
    ctx.fillRect(ox + 3, oy + obs.h - 7, obs.w - 6, 3);
    ctx.fillStyle = colors.text;
    ctx.font = "bold 9px monospace";
    ctx.fillText("BEAM", ox + 6, oy + 18);
    return;
  }

  if (obs.kind === "split_gate") {
    ctx.fillStyle = colors.bg;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = colors.sun;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    // Dual stacked barrier bands & bottom laser rail
    ctx.fillStyle = colors.mutedSoft;
    ctx.fillRect(ox + 4, oy + 8, obs.w - 8, 16);
    ctx.fillRect(ox + 4, oy + 32, obs.w - 8, 16);
    ctx.fillStyle = colors.sun;
    ctx.fillRect(ox + 2, oy + obs.h - 6, obs.w - 4, 3);

    ctx.fillStyle = colors.text;
    ctx.font = "bold 9px monospace";
    ctx.fillText("SLIDE", ox + 8, oy + obs.h - 14);
    return;
  }

  if (obs.kind === "vertical_mover") {
    // Faint vertical travel track so player predicts full oscillation
    ctx.save();
    ctx.strokeStyle = colors.mutedSoft;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ox + obs.w / 2, obs.anchorY - obs.ampY + 4);
    ctx.lineTo(ox + obs.w / 2, obs.anchorY + obs.ampY + obs.h - 4);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = colors.bg;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    ctx.fillStyle = colors.sun;
    ctx.fillRect(ox + 5, oy + 5, obs.w - 10, 4);
    ctx.fillRect(ox + 5, oy + obs.h - 9, obs.w - 10, 4);
    return;
  }

  if (obs.kind === "horizontal_mover") {
    // Faint horizontal surge rail
    ctx.fillStyle = colors.mutedSoft;
    ctx.fillRect(bx - obs.ampX, GROUND_Y - 3, obs.ampX * 2 + obs.w, 2);

    ctx.fillStyle = colors.bg;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = colors.sun;
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    ctx.fillStyle = colors.sun;
    ctx.font = "bold 9px monospace";
    ctx.fillText("<>", ox + 6, oy + 17);
    return;
  }

  if (obs.kind === "orbit_hazard") {
    const cx = obs.baseX;
    const cy = obs.anchorY;

    // Faint dotted circular orbit path + central hub marker
    ctx.save();
    ctx.strokeStyle = colors.mutedSoft;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, obs.orbitRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = colors.muted;
    ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 4, 4);

    // Connecting tether + revolving hazard orb
    const orbX = ox + obs.w / 2;
    const orbY = oy + obs.h / 2;
    ctx.strokeStyle = colors.mutedSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(orbX, orbY);
    ctx.stroke();

    ctx.fillStyle = colors.sun;
    ctx.beginPath();
    ctx.arc(orbX, orbY, obs.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }

  if (obs.kind === "wave_mover") {
    ctx.save();
    ctx.strokeStyle = colors.mutedSoft;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.ellipse(bx + obs.w / 2, obs.anchorY + obs.h / 2, obs.ampX, obs.ampY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const orbX = ox + obs.w / 2;
    const orbY = oy + obs.h / 2;
    ctx.fillStyle = colors.sun;
    ctx.beginPath();
    ctx.moveTo(orbX, oy);
    ctx.lineTo(ox + obs.w, orbY);
    ctx.lineTo(orbX, oy + obs.h);
    ctx.lineTo(ox, orbY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    return;
  }

  if (obs.kind === "phasing_block") {
    ctx.save();
    if (!obs.solidActive) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);
      ctx.fillStyle = colors.muted;
      ctx.font = "bold 8px monospace";
      ctx.fillText("PHSE", ox + 4, oy + 19);
    } else {
      ctx.fillStyle = colors.text;
      ctx.fillRect(ox, oy, obs.w, obs.h);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(ox + 4, oy + 4, obs.w - 8, obs.h - 8);
      ctx.fillStyle = colors.sun;
      ctx.font = "bold 8px monospace";
      ctx.fillText("LOCK", ox + 4, oy + 20);
    }
    ctx.restore();
    return;
  }

  if (obs.kind === "vault") {
    ctx.fillStyle = colors.bg;
    ctx.fillRect(ox, oy, obs.w, obs.h);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + 0.5, oy + 0.5, obs.w - 1, obs.h - 1);

    ctx.fillStyle = colors.muted;
    ctx.fillRect(ox + 4, oy + 5, obs.w - 8, 4);
    ctx.fillStyle = colors.text;
    ctx.font = "bold 9px monospace";
    ctx.fillText("BLK", ox + 6, oy + 23);
    return;
  }

  // Standard hurdle / combo_low
  ctx.fillStyle = colors.text;
  ctx.fillRect(ox, oy, obs.w, obs.h);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(ox + 3, oy + 4, obs.w - 6, obs.h - 8);
  ctx.fillStyle = colors.sun;
  ctx.fillRect(ox + 5, oy + 6, obs.w - 10, 3);
}

function drawWinningGate(
  ctx: CanvasRenderingContext2D,
  gate: WinningGate,
  distancePx: number,
  colors: ActiveCanvasColors
) {
  const gx = Math.round(gate.x);
  const gy = Math.round(gate.y);

  ctx.save();
  ctx.shadowColor = colors.accent;
  ctx.shadowBlur = 14;

  ctx.fillStyle = colors.accentSoft;
  ctx.fillRect(gx + 5, gy + 16, gate.w - 10, gate.h - 16);

  const pulseOffset = Math.floor(distancePx * 0.25) % 8;
  ctx.fillStyle = colors.accentMid;
  for (let bx = gx + 8 + pulseOffset; bx < gx + gate.w - 8; bx += 10) {
    ctx.fillRect(bx, gy + 18, 2, gate.h - 20);
  }

  ctx.strokeStyle = colors.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(gx + 1, gy + 14, gate.w - 2, gate.h - 14);

  ctx.fillStyle = colors.accent;
  ctx.fillRect(gx - 10, gy - 2, gate.w + 20, 15);
  ctx.shadowBlur = 0;
  ctx.fillStyle = colors.bg;
  ctx.font = "bold 9px monospace";
  ctx.fillText("GATE // HOME", gx - 4, gy + 9);
  ctx.restore();
}

function renderScene(
  ctx: CanvasRenderingContext2D,
  engine: EngineState,
  colors: ActiveCanvasColors,
  themeId: M2ThemeId
) {
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle sun disc silhouette during Morning White mode
  if (themeId === "morning") {
    ctx.fillStyle = colors.sunSoft;
    ctx.beginPath();
    ctx.arc(CANVAS_W - 88, 52, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  if (engine.portalFlashFrames > 0) {
    ctx.fillStyle = colors.accentMid;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  if (engine.glitchFrames > 0) {
    ctx.fillStyle = colors.muted;
    ctx.fillRect(0, (engine.glitchFrames * 29) % (CANVAS_H - 12), CANVAS_W, 5);
  }

  // Parallax rooftop skyline
  const parallaxOffset = engine.distancePx * 0.25;
  ctx.strokeStyle = colors.muted;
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

  // Horizon rail
  ctx.strokeStyle = engine.phase === "won" ? colors.accent : colors.text;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 0.5);
  ctx.lineTo(CANVAS_W, GROUND_Y + 0.5);
  ctx.stroke();

  // Scrolling track ties
  ctx.fillStyle = colors.muted;
  const step = 28;
  const shift = Math.floor(engine.distancePx) % step;
  for (let x = -shift; x < CANVAS_W; x += step) {
    ctx.fillRect(x, GROUND_Y + 5, 12, 2);
  }

  for (const obs of engine.obstacles) {
    drawObstacle(ctx, obs, colors);
  }

  if (engine.gate) {
    drawWinningGate(ctx, engine.gate, engine.distancePx, colors);
  }

  for (const p of engine.particles) {
    ctx.fillStyle = p.isAccent ? colors.accent : colors.sun;
    ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
  }

  drawParkourRunner(ctx, engine, colors);
}

export interface SectorRunnerExtendedProps extends SectorRunnerProps {
  paused?: boolean;
  onSlide?: () => void;
  level?: number;
  onLevelChange?: (nextLevel: number) => void;
}

export default function SectorRunnerGame({
  onWin,
  onExit,
  playSfx,
  t,
  paused = false,
  onSlide,
  level: externalLevel,
  onLevelChange,
}: SectorRunnerExtendedProps) {
  const prefersReduced = useReducedMotion();

  const [internalLevel, setInternalLevel] = useState(1);
  const activeLevel = externalLevel ?? internalLevel;
  const themeId = getThemeForLevel(activeLevel);
  const themePal = M2_THEMES[themeId];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<EngineState>(createInitialEngine("idle", activeLevel));
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  const onWinRef = useRef(onWin);
  const onExitRef = useRef(onExit);
  const playSfxRef = useRef(playSfx);
  const onSlideRef = useRef(onSlide);
  const onLevelChangeRef = useRef(onLevelChange);

  useEffect(() => {
    onWinRef.current = onWin;
    onExitRef.current = onExit;
    playSfxRef.current = playSfx;
    onSlideRef.current = onSlide;
    onLevelChangeRef.current = onLevelChange;
  }, [onExit, onLevelChange, onSlide, onWin, playSfx]);

  // Smooth RGB transition tracking inside canvas
  const colorTransitionRef = useRef<{
    from: CanvasColorsRgb;
    to: CanvasColorsRgb;
    startTs: number;
    latest: CanvasColorsRgb;
    themeId: M2ThemeId;
  }>({
    from: toCanvasRgb(themeId),
    to: toCanvasRgb(themeId),
    startTs: 0,
    latest: toCanvasRgb(themeId),
    themeId,
  });

  useEffect(() => {
    const cur = colorTransitionRef.current;
    const next = toCanvasRgb(themeId);
    cur.from = cur.latest;
    cur.to = next;
    cur.themeId = themeId;
    cur.startTs = typeof performance !== "undefined" ? performance.now() : 0;
    if (prefersReduced) {
      cur.from = next;
      cur.latest = next;
    }
  }, [prefersReduced, themeId]);

  const [hud, setHud] = useState<HudSnapshot>({
    level: activeLevel,
    targetObstacles: getTargetCountForLevel(activeLevel),
    phase: "idle",
    score: 0,
    gateActive: false,
    countdown: null,
  });

  const syncHud = useCallback(() => {
    const e = engineRef.current;
    const gateActive = e.gate !== null;
    setHud((prev) => {
      if (
        prev.level === e.level &&
        prev.targetObstacles === e.targetObstacles &&
        prev.phase === e.phase &&
        prev.score === e.score &&
        prev.gateActive === gateActive &&
        prev.countdown === e.countdown
      ) {
        return prev;
      }
      return {
        level: e.level,
        targetObstacles: e.targetObstacles,
        phase: e.phase,
        score: e.score,
        gateActive,
        countdown: e.countdown,
      };
    });
  }, []);

  const drawNow = useCallback(
    (nowTs?: number) => {
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;

      const ts = nowTs ?? (typeof performance !== "undefined" ? performance.now() : 0);
      const tr = colorTransitionRef.current;
      const prog = prefersReduced
        ? 1
        : Math.min(1, Math.max(0, (ts - tr.startTs) / THEME_TRANSITION_MS));

      if (prog >= 1) {
        tr.latest = tr.to;
      } else {
        tr.latest = {
          bg: lerpRgbTuple(tr.from.bg, tr.to.bg, prog),
          text: lerpRgbTuple(tr.from.text, tr.to.text, prog),
          muted: lerpRgbTuple(tr.from.muted, tr.to.muted, prog),
          accent: lerpRgbTuple(tr.from.accent, tr.to.accent, prog),
          accentText: lerpRgbTuple(tr.from.accentText, tr.to.accentText, prog),
          sunAccent: lerpRgbTuple(tr.from.sunAccent, tr.to.sunAccent, prog),
        };
      }

      const activeColors: ActiveCanvasColors = {
        bg: mixColor(tr.from.bg, tr.to.bg, prog),
        text: mixColor(tr.from.text, tr.to.text, prog),
        muted: mixColor(tr.from.muted, tr.to.muted, prog),
        accent: mixColor(tr.from.accent, tr.to.accent, prog),
        accentSoft: mixColor(tr.from.accent, tr.to.accent, prog, 0.14),
        accentMid: mixColor(tr.from.accent, tr.to.accent, prog, 0.36),
        accentText: mixColor(tr.from.accentText, tr.to.accentText, prog),
        sun: mixColor(tr.from.sunAccent, tr.to.sunAccent, prog),
        sunSoft: mixColor(tr.from.sunAccent, tr.to.sunAccent, prog, 0.16),
        textSoft: mixColor(tr.from.text, tr.to.text, prog, 0.25),
        mutedSoft: mixColor(tr.from.muted, tr.to.muted, prog, 0.45),
      };

      renderScene(ctx, engineRef.current, activeColors, tr.themeId);
    },
    [prefersReduced]
  );

  // Sync external level change if driven from parent without clicking PLAY AGAIN directly
  useEffect(() => {
    if (engineRef.current.level !== activeLevel) {
      engineRef.current.level = activeLevel;
      engineRef.current.targetObstacles = getTargetCountForLevel(activeLevel);
      syncHud();
      drawNow();
    }
  }, [activeLevel, drawNow, syncHud]);

  // 10-second post-win automatic redirect countdown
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

  const startCurrentLevel = useCallback(() => {
    const currentLv = engineRef.current.level;
    engineRef.current = createInitialEngine("running", currentLv);
    syncHud();
    drawNow();
  }, [drawNow, syncHud]);

  const startNextLevel = useCallback(() => {
    const nextLv = engineRef.current.level + 1;
    setInternalLevel(nextLv);
    onLevelChangeRef.current?.(nextLv);
    engineRef.current = createInitialEngine("running", nextLv);
    syncHud();
    drawNow();
  }, [drawNow, syncHud]);

  const triggerJump = useCallback(() => {
    const e = engineRef.current;
    if (e.phase === "idle" || e.phase === "dead") {
      startCurrentLevel();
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
  }, [startCurrentLevel]);

  const releaseJump = useCallback(() => {
    const e = engineRef.current;
    e.jumpHeld = false;
    if (!e.isGrounded && e.playerVY < -4.2) {
      e.playerVY *= 0.58;
    }
  }, []);

  const setSlide = useCallback(
    (sliding: boolean) => {
      const e = engineRef.current;
      if (e.phase === "idle" && sliding) {
        startCurrentLevel();
        return;
      }
      if (e.phase !== "running") return;

      const wasSliding = e.isSliding;
      e.isSliding = sliding;
      if (sliding && !wasSliding) {
        onSlideRef.current?.();
        if (e.isGrounded) {
          emitDust(e, PLAYER_X + 12, GROUND_Y, 3);
        }
      }
    },
    [startCurrentLevel]
  );

  const handleAutoRepair = useCallback(() => {
    const e = engineRef.current;
    e.phase = "won";
    e.score = e.targetObstacles;
    e.gate = {
      x: PLAYER_X - 8,
      y: GROUND_Y - GATE_H,
      w: GATE_W,
      h: GATE_H,
      entered: true,
    };
    e.portalFlashFrames = 14;
    e.countdown = WIN_COUNTDOWN_SECONDS;
    playSfxRef.current("win");
    syncHud();
    drawNow();
  }, [drawNow, syncHud]);

  const handleStayHere = useCallback(() => {
    engineRef.current.countdown = null;
    syncHud();
    onExitRef.current();
  }, [syncHud]);

  const handleGoHomeNow = useCallback(() => {
    onWinRef.current();
  }, []);

  // Strict controls: W/ArrowUp = Jump, S/ArrowDown = Lean Down, isolated from text fields
  useEffect(() => {
    if (paused) return;

    const isTextField = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTextField(event.target) || isTextField(document.activeElement)) {
        return;
      }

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
      if (isTextField(event.target) || isTextField(document.activeElement)) {
        return;
      }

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

  // Smooth 60fps animation & delta-time physics loop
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
        if (e.glitchFrames > 0) e.glitchFrames = Math.max(0, e.glitchFrames - 1);
        if (e.portalFlashFrames > 0) e.portalFlashFrames = Math.max(0, e.portalFlashFrames - 1);

        if (e.phase === "idle") {
          e.distancePx += getLevelSpeedBounds(e.level).min * 0.8 * dt;
        } else if (e.phase === "running") {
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

          const bounds = getLevelSpeedBounds(e.level);
          e.speed = Math.min(
            bounds.min + (e.score / e.targetObstacles) * (bounds.max - bounds.min),
            bounds.max
          );
          const moveX = e.speed * dt;
          e.distancePx += moveX;

          for (const obs of e.obstacles) {
            updateObstacleKinematics(obs, moveX, dt);
            if (!obs.passed && obs.baseX + obs.w < PLAYER_X) {
              obs.passed = true;
              e.score += 1;
            }
          }

          e.obstacles = e.obstacles.filter((obs) => obs.baseX + obs.w + 48 >= -40);

          if (e.spawnedCount < e.targetObstacles) {
            const lastObs = e.obstacles[e.obstacles.length - 1] ?? null;
            if (!lastObs) {
              const first = buildObstacle(e.nextObstacleId, CANVAS_W + 40, null, e.level);
              e.obstacles.push(first);
              e.spawnedCount += 1;
              e.nextObstacleId += 1;
            } else {
              const candidate = buildObstacle(
                e.nextObstacleId,
                CANVAS_W + 40,
                lastObs.kind,
                e.level
              );
              const neededGap = computeFairGap(e.speed, lastObs, candidate.kind, e.level);
              if (lastObs.baseX + lastObs.w <= CANVAS_W - neededGap) {
                e.obstacles.push(candidate);
                e.spawnedCount += 1;
                e.nextObstacleId += 1;
              }
            }
          } else if (e.score >= e.targetObstacles && !e.gate) {
            e.gate = {
              x: CANVAS_W + 50,
              y: GROUND_Y - GATE_H,
              w: GATE_W,
              h: GATE_H,
              entered: false,
            };
          }

          if (e.gate) {
            e.gate.x -= moveX;
            if (Math.random() < 0.45) {
              emitDust(
                e,
                e.gate.x + Math.random() * e.gate.w,
                GROUND_Y - Math.random() * 55,
                1,
                true
              );
            }
          }

          for (const p of e.particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= 0.055 * dt;
          }
          e.particles = e.particles.filter((p) => p.life > 0);

          const boxW = e.isSliding && e.isGrounded ? SLIDE_W : STAND_W;
          const boxH = e.isSliding && e.isGrounded ? SLIDE_H : STAND_H;
          const boxY = e.isGrounded ? GROUND_Y - boxH : e.playerY;

          const hit = e.obstacles.some((obs) =>
            checkObstacleCollision(PLAYER_X + 4, boxY + 4, boxW - 8, boxH - 6, obs)
          );

          if (hit) {
            e.phase = "dead";
            e.glitchFrames = 8;
            playSfxRef.current("hit");
            syncHud();
          } else if (
            e.gate &&
            !e.gate.entered &&
            e.gate.x <= PLAYER_X + STAND_W - 4
          ) {
            e.gate.entered = true;
            e.phase = "won";
            e.portalFlashFrames = 14;
            e.countdown = WIN_COUNTDOWN_SECONDS;
            emitDust(e, PLAYER_X + 12, GROUND_Y - 18, 12, true);
            playSfxRef.current("win");
            syncHud();
          } else {
            syncHud();
          }
        } else if (e.phase === "won") {
          for (const p of e.particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= 0.04 * dt;
          }
          e.particles = e.particles.filter((p) => p.life > 0);
        }
      }

      drawNow(ts);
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

  const obstaclePct = Math.min(
    Math.round((hud.score / hud.targetObstacles) * 95),
    95
  );
  const pct = hud.phase === "won" ? 100 : obstaclePct;
  const filledBlocks = Math.round(pct / 10);
  const emptyBlocks = 10 - filledBlocks;
  const barText = `[${"█".repeat(filledBlocks)}${"-".repeat(emptyBlocks)}] ${pct}%`;
  const levelPadded = String(hud.level).padStart(2, "0");

  const themeTransition = prefersReduced
    ? "none"
    : "background-color 1.4s ease, color 1.4s ease, border-color 1.4s ease";

  const primaryBtnStyle: CSSProperties = {
    minHeight: "48px",
    padding: "12px 20px",
    maxWidth: "100%",
    border: `2px solid ${themePal.text}`,
    borderRadius: 0,
    backgroundColor: themePal.surfaceSolid,
    color: themePal.text,
    fontFamily: "inherit",
    fontSize: "15px",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    cursor: "pointer",
    boxShadow: `3px 3px 0 ${themePal.shadow}`,
    transition: themeTransition,
  };

  const accentBtnStyle: CSSProperties = {
    minHeight: "48px",
    padding: "12px 20px",
    maxWidth: "100%",
    border: `2px solid ${themePal.accentText}`,
    borderRadius: 0,
    backgroundColor: themePal.surfaceSolid,
    color: themePal.accentText,
    fontFamily: "inherit",
    fontSize: "15px",
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    cursor: "pointer",
    boxShadow: `3px 3px 0 ${themePal.accentText}`,
    transition: themeTransition,
  };

  const touchBtnStyle: CSSProperties = {
    minHeight: "48px",
    minWidth: 0,
    border: `2px solid ${themePal.border}`,
    borderRadius: 0,
    backgroundColor: themePal.surfaceSolid,
    color: themePal.text,
    padding: "0.65rem 0.35rem",
    fontFamily: "inherit",
    fontSize: "clamp(0.74rem, 3.1vw, 0.9rem)",
    fontWeight: 700,
    textAlign: "center",
    cursor: "pointer",
    userSelect: "none",
    touchAction: "manipulation",
    boxShadow: `2px 2px 0 ${themePal.shadow}`,
    transition: themeTransition,
  };

  return (
    <div style={{ width: "100%" }}>
      {/* Live ASCII Recovery Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Level ${levelPadded} ${t("runner.progress_aria")} ${pct}%`}
        style={{
          color: themePal.accentText,
          fontSize: "0.88rem",
          fontWeight: 700,
          marginBottom: "0.55rem",
          overflowWrap: "anywhere",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "0.5rem",
          transition: themeTransition,
        }}
      >
        <span>
          LEVEL {levelPadded} {t("runner.recovery_prefix")} {barText}
        </span>
        {hud.gateActive && hud.phase === "running" && (
          <span style={{ color: themePal.accentText }}>{t("runner.gate_inbound")}</span>
        )}
      </div>

      {/* Playable Vector Parkour Canvas */}
      <div
        style={{
          position: "relative",
          border: `2px solid ${themePal.border}`,
          borderRadius: 0,
          backgroundColor: themePal.bg,
          transition: themeTransition,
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

      {/* Idle Start Row */}
      {hud.phase === "idle" && (
        <div
          style={{
            marginTop: "0.65rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.65rem",
          }}
        >
          <span style={{ color: themePal.text, fontSize: "0.84rem", fontWeight: 700 }}>
            {t("runner.idle_prompt")}
          </span>
          <button type="button" onClick={startCurrentLevel} style={primaryBtnStyle}>
            {t("runner.start_btn")} {levelPadded}
          </button>
        </div>
      )}

      {/* Collision Impact Alert (Retries Current Level) */}
      {hud.phase === "dead" && (
        <div
          role="alert"
          style={{
            marginTop: "0.65rem",
            border: `2px solid ${themePal.text}`,
            borderRadius: 0,
            padding: "0.6rem 0.75rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.65rem",
            transition: themeTransition,
          }}
        >
          <span style={{ color: themePal.text, fontSize: "0.85rem", fontWeight: 700 }}>
            {t("runner.impact")}
          </span>
          <button type="button" onClick={startCurrentLevel} style={primaryBtnStyle}>
            {t("runner.retry_btn")} {levelPadded}
          </button>
        </div>
      )}

      {/* Win Gate Overlay + Full 10s Countdown + Enlarged Buttons */}
      {hud.phase === "won" && (
        <div
          role="status"
          aria-live="polite"
          style={{
            marginTop: "0.65rem",
            border: `2px solid ${themePal.accentText}`,
            borderRadius: 0,
            padding: "0.75rem 0.85rem",
            backgroundColor: themePal.surface,
            display: "flex",
            flexDirection: "column",
            gap: "0.6rem",
            transition: themeTransition,
          }}
        >
          <div style={{ color: themePal.accentText, fontSize: "0.95rem", fontWeight: 700 }}>
            LEVEL {hud.level} {t("runner.win_banner_suffix")}
          </div>

          <div style={{ color: themePal.accentText, fontSize: "0.88rem", fontWeight: 700 }}>
            {hud.countdown !== null && hud.countdown > 0
              ? `${t("runner.win_prefix")} ${hud.countdown}s...`
              : t("runner.restored_stay")}
          </div>

          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <button type="button" onClick={startNextLevel} style={accentBtnStyle}>
              {t("runner.play_again")} (LEVEL {hud.level + 1})]
            </button>

            {hud.countdown !== null && (
              <button
                type="button"
                onClick={handleStayHere}
                aria-label={t("runner.stay_aria")}
                style={primaryBtnStyle}
              >
                {t("runner.stay")}
              </button>
            )}

            <button
              type="button"
              onClick={handleGoHomeNow}
              style={primaryBtnStyle}
            >
              {t("runner.go_home_now")}
            </button>
          </div>
        </div>
      )}

      {/* Reduced-Motion Accessible Fallback */}
      {prefersReduced && hud.phase !== "won" && (
        <div style={{ marginTop: "0.65rem" }}>
          <button
            type="button"
            onClick={handleAutoRepair}
            style={accentBtnStyle}
            aria-label={t("runner.autorepair_aria")}
          >
            {t("runner.autorepair")}
          </button>
        </div>
      )}

      {/* Mobile / Thumb Touch Controls */}
      <div
        style={{
          marginTop: "0.65rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0.65rem",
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
          style={touchBtnStyle}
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
          style={touchBtnStyle}
          aria-label={t("runner.lean_aria")}
        >
          {t("runner.lean_btn")}
        </button>
      </div>
    </div>
  );
}
