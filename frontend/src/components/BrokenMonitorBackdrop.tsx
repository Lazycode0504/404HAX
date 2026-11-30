"use client";
// src/components/BrokenMonitorBackdrop.tsx
// Layer 0: Theme-aware SVG/CSS broken CRT monitor hairline fractures, glints, dead pixels, vignette, scanlines (pointer-events: none)
// Layer 1: Full-viewport interactive monospace data field reactive to window mousemove, smoothly transitioning across themes

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { M2_THEMES, type M2ThemeId } from "@/lib/m2Themes";

const DATA_TOKENS = [
  "010010",
  "010110",
  "110010",
  "ERR_404",
  "0x89F0",
  "0x1F4A",
  "BAD_SECT",
  "NULL_PTR",
  "SEG_FAULT",
  "NO_CARRIER",
  "ERR_0x1F",
  "404",
  "INODE_00",
  "0xDEADBEEF",
  "101101",
  "SEEK_ERR",
];

const PARTICLE_COUNT = 50;
const REPEL_RADIUS = 128;
const TRANSITION_MS = 1400;

interface CodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  text: string;
  alpha: number;
  fontSize: number;
  energy: number;
  colorSlot: 0 | 1 | 2;
  scrambleTicks: number;
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a: Rgb, b: Rgb, t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

interface PaletteRgb {
  calm: Rgb;
  active: [Rgb, Rgb, Rgb];
}

function toPaletteRgb(theme: M2ThemeId): PaletteRgb {
  const pal = M2_THEMES[theme];
  return {
    calm: hexToRgb(pal.particleCalm),
    active: [
      hexToRgb(pal.particleActive[0]),
      hexToRgb(pal.particleActive[1]),
      hexToRgb(pal.particleActive[2]),
    ],
  };
}

function pickToken(): string {
  return DATA_TOKENS[Math.floor(Math.random() * DATA_TOKENS.length)];
}

function scrambleString(input: string): string {
  const glyphs = "0123456789ABCDEFX_";
  const chars = input.split("");
  const idx = Math.floor(Math.random() * chars.length);
  chars[idx] = glyphs[Math.floor(Math.random() * glyphs.length)];
  return chars.join("");
}

function createParticles(width: number, height: number): CodeParticle[] {
  const list: CodeParticle[] = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.22 + Math.random() * 0.45;
    const baseVx = Math.cos(angle) * speed;
    const baseVy = Math.sin(angle) * speed;
    list.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: baseVx,
      vy: baseVy,
      baseVx,
      baseVy,
      text: pickToken(),
      alpha: 0.26 + Math.random() * 0.34,
      fontSize: 11 + Math.floor(Math.random() * 4),
      energy: 0,
      colorSlot: (i % 3) as 0 | 1 | 2,
      scrambleTicks: 0,
    });
  }
  return list;
}

export default function BrokenMonitorBackdrop({
  theme = "night",
}: {
  theme?: M2ThemeId;
}) {
  const prefersReduced = useReducedMotion();
  const pal = M2_THEMES[theme];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  // Track smooth 1.4s RGB cross-fade across themes for Layer 1 canvas particles
  const colorTransitionRef = useRef<{
    from: PaletteRgb;
    to: PaletteRgb;
    startTs: number;
    latest: PaletteRgb;
  }>({
    from: toPaletteRgb(theme),
    to: toPaletteRgb(theme),
    startTs: 0,
    latest: toPaletteRgb(theme),
  });

  const drawStaticRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const next = toPaletteRgb(theme);
    const cur = colorTransitionRef.current;
    cur.from = cur.latest;
    cur.to = next;
    cur.startTs = typeof performance !== "undefined" ? performance.now() : 0;
    if (prefersReduced) {
      cur.from = next;
      cur.latest = next;
      drawStaticRef.current?.();
    }
  }, [prefersReduced, theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles = createParticles(width, height);
    let rafId: number | null = null;
    let lastTs = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawParticles = (nowTs: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = "middle";

      const tr = colorTransitionRef.current;
      const progress = prefersReduced
        ? 1
        : Math.min(1, Math.max(0, (nowTs - tr.startTs) / TRANSITION_MS));

      const calmColor = mixRgb(tr.from.calm, tr.to.calm, progress);
      const activeColors: [string, string, string] = [
        mixRgb(tr.from.active[0], tr.to.active[0], progress),
        mixRgb(tr.from.active[1], tr.to.active[1], progress),
        mixRgb(tr.from.active[2], tr.to.active[2], progress),
      ];

      if (progress >= 1) {
        tr.latest = tr.to;
      } else {
        const lerpRgb = (a: Rgb, b: Rgb): Rgb => [
          Math.round(a[0] + (b[0] - a[0]) * progress),
          Math.round(a[1] + (b[1] - a[1]) * progress),
          Math.round(a[2] + (b[2] - a[2]) * progress),
        ];
        tr.latest = {
          calm: lerpRgb(tr.from.calm, tr.to.calm),
          active: [
            lerpRgb(tr.from.active[0], tr.to.active[0]),
            lerpRgb(tr.from.active[1], tr.to.active[1]),
            lerpRgb(tr.from.active[2], tr.to.active[2]),
          ],
        };
      }

      for (const p of particles) {
        ctx.font = `${p.fontSize}px 'IBM Plex Mono', 'JetBrains Mono', monospace`;

        if (p.energy > 0.12) {
          ctx.globalAlpha = Math.min(0.95, p.alpha + p.energy * 0.58);
          ctx.fillStyle = activeColors[p.colorSlot];
        } else {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = calmColor;
        }

        const jitterX = p.scrambleTicks > 0 ? (Math.random() - 0.5) * 3.5 : 0;
        const jitterY = p.scrambleTicks > 0 ? (Math.random() - 0.5) * 2.5 : 0;

        ctx.fillText(p.text, p.x + jitterX, p.y + jitterY);
      }
      ctx.globalAlpha = 1;
    };

    drawStaticRef.current = () => {
      drawParticles(typeof performance !== "undefined" ? performance.now() : 0);
    };

    resize();
    drawParticles(typeof performance !== "undefined" ? performance.now() : 0);

    if (prefersReduced) {
      window.addEventListener("resize", resize);
      return () => {
        drawStaticRef.current = null;
        window.removeEventListener("resize", resize);
      };
    }

    const onMouseMove = (event: MouseEvent) => {
      pointerRef.current.x = event.clientX;
      pointerRef.current.y = event.clientY;
      pointerRef.current.active = true;
    };

    const onMouseLeave = () => {
      pointerRef.current.active = false;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pointerRef.current.x = touch.clientX;
      pointerRef.current.y = touch.clientY;
      pointerRef.current.active = true;
    };

    const step = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(Math.max((ts - lastTs) / 16.6667, 0.2), 2.5);
      lastTs = ts;

      const ptr = pointerRef.current;

      for (const p of particles) {
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < REPEL_RADIUS * REPEL_RADIUS && distSq > 0.5) {
            const dist = Math.sqrt(distSq);
            const strength = (1 - dist / REPEL_RADIUS) * 1.45;
            const nx = dx / dist;
            const ny = dy / dist;

            p.vx += nx * strength * dt;
            p.vy += ny * strength * dt;
            p.baseVx = Math.max(-0.9, Math.min(0.9, p.baseVx + nx * 0.04));
            p.baseVy = Math.max(-0.9, Math.min(0.9, p.baseVy + ny * 0.04));
            p.energy = Math.min(1, p.energy + strength * 0.45);

            if (p.scrambleTicks === 0) {
              p.text = scrambleString(p.text);
              p.scrambleTicks = 10;
            }
          }
        }

        p.vx += (p.baseVx - p.vx) * 0.04 * dt;
        p.vy += (p.baseVy - p.vy) * 0.04 * dt;
        p.energy = Math.max(0, p.energy - 0.015 * dt);

        if (p.scrambleTicks > 0) {
          p.scrambleTicks -= 1;
          if (p.scrambleTicks === 0 && Math.random() < 0.35) {
            p.text = pickToken();
          }
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.x < -80) p.x = width + 60;
        if (p.x > width + 80) p.x = -60;
        if (p.y < -24) p.y = height + 20;
        if (p.y > height + 24) p.y = -20;
      }

      drawParticles(ts);
      rafId = window.requestAnimationFrame(step);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(step);

    return () => {
      drawStaticRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [prefersReduced]);

  const bgTransition = prefersReduced
    ? "none"
    : "background-color 1.4s ease, color 1.4s ease, filter 1.4s ease";
  const svgTransition = prefersReduced
    ? "none"
    : "stroke 1.4s ease, fill 1.4s ease, stroke-opacity 1.4s ease";

  return (
    <>
      {/* Layer 0: Theme-Aware Broken CRT Monitor Glass Overlay (pointer-events: none) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          backgroundColor: pal.bg,
          transition: bgTransition,
          overflow: "hidden",
        }}
      >
        {/* Subtle CRT Scanlines + Soft Bezel Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: prefersReduced
              ? "none"
              : `repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, ${pal.scanlineRgba} 3px, ${pal.scanlineRgba} 4px)`,
            opacity: 0.72,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at center, transparent 54%, ${pal.vignetteRgba} 100%)`,
          }}
        />

        {/* Vector Cracked Glass Impact & Radiating Hairline Fractures */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
        >
          {/* Impact point near top-right monitor corner */}
          <g
            stroke={pal.crackStroke}
            strokeOpacity={pal.crackOpacity}
            fill="none"
            strokeLinecap="round"
            style={{ transition: svgTransition }}
          >
            <path d="M 1345 62 L 1180 18 L 1010 5" strokeWidth="1.2" />
            <path d="M 1345 62 L 1225 110 L 1065 182 L 945 252" strokeWidth="1.35" />
            <path d="M 1345 62 L 1280 210 L 1245 365 L 1210 540" strokeWidth="1.1" />
            <path d="M 1345 62 L 1398 188 L 1435 340" strokeWidth="1.25" />
            <path d="M 1345 62 L 1418 28" strokeWidth="1" />
            <path d="M 1225 110 L 1140 96 L 1045 68" strokeWidth="0.9" />
            <path d="M 1280 210 L 1348 275 L 1425 312" strokeWidth="0.85" />
            <path d="M 1065 182 L 990 165" strokeWidth="0.75" />
            {/* Spiderweb fracture arcs */}
            <path d="M 1292 48 Q 1308 86 1365 98" strokeWidth="0.9" />
            <path d="M 1252 38 Q 1272 118 1384 142" strokeWidth="0.85" />
            <path d="M 1205 26 Q 1236 158 1408 206" strokeWidth="0.7" />
          </g>

          {/* Subtle glass-edge specular glints */}
          <g
            stroke={pal.crackGlint}
            strokeOpacity={theme === "morning" ? 0.42 : 0.1}
            fill="none"
            strokeWidth="0.8"
            style={{ transition: svgTransition }}
          >
            <path d="M 1344 63 L 1226 112 L 1067 184" />
            <path d="M 1346 61 L 1282 211" />
            <path d="M 1344 63 L 1396 189" />
          </g>

          {/* Secondary subtle bottom-left stress fracture */}
          <g
            stroke={pal.crackStroke}
            strokeOpacity={pal.crackOpacity * 0.72}
            fill="none"
            style={{ transition: svgTransition }}
          >
            <path d="M 28 858 L 118 790 L 195 765" strokeWidth="1" />
            <path d="M 28 858 L 82 885" strokeWidth="0.9" />
            <path d="M 118 790 L 145 732" strokeWidth="0.75" />
          </g>

          {/* Impact starburst micro-shatter */}
          <circle
            cx="1345"
            cy="62"
            r="4"
            fill={pal.crackStroke}
            fillOpacity={pal.crackOpacity}
            style={{ transition: svgTransition }}
          />
          <circle
            cx="1345"
            cy="62"
            r="11"
            stroke={pal.crackStroke}
            strokeOpacity={pal.crackOpacity * 0.9}
            fill="none"
            style={{ transition: svgTransition }}
          />

          {/* Dead-pixel clusters near bezel edges */}
          <g fill={pal.muted} fillOpacity="0.45" style={{ transition: svgTransition }}>
            <rect x="1332" y="54" width="4" height="4" />
            <rect x="1338" y="58" width="3" height="3" />
            <rect x="1352" y="70" width="4" height="4" />
            <rect x="18" y="210" width="3" height="3" />
            <rect x="22" y="214" width="3" height="3" />
            <rect x="1410" y="790" width="4" height="4" />
          </g>
          <g fill={pal.accent} fillOpacity="0.22" style={{ transition: svgTransition }}>
            <rect x="1336" y="54" width="2" height="2" />
            <rect x="22" y="210" width="2" height="2" />
          </g>
        </svg>
      </div>

      {/* Layer 1: Full-Viewport Interactive Retro Data Field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
          display: "block",
        }}
      />
    </>
  );
}
