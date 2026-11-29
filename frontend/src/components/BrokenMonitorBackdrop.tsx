"use client";
// src/components/BrokenMonitorBackdrop.tsx
// Layer 0: SVG/CSS broken CRT monitor cracks, dead pixels, vignette, scanlines (pointer-events: none)
// Layer 1: Full-viewport interactive monospace data field reactive to window mousemove

import { useEffect, useRef, useSyncExternalStore } from "react";

const C_BG = "#1a1a16";
const C_AMBER = "#ffcf7b";
const C_BEZEL = "#666258";
const C_GREEN = "#9dff7a";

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

const PARTICLE_COUNT = 52;
const REPEL_RADIUS = 128;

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
  energy: number; // 0 = calm muted (#666258), >0 = disturbed (#ffcf7b / #9dff7a)
  accentGreen: boolean;
  scrambleTicks: number;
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
      alpha: 0.24 + Math.random() * 0.36,
      fontSize: 11 + Math.floor(Math.random() * 4),
      energy: 0,
      accentGreen: Math.random() < 0.32,
      scrambleTicks: 0,
    });
  }
  return list;
}

export default function BrokenMonitorBackdrop() {
  const prefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = createParticles(width, height);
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

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = "middle";

      for (const p of particles) {
        ctx.font = `${p.fontSize}px 'IBM Plex Mono', 'JetBrains Mono', monospace`;

        if (p.energy > 0.12) {
          ctx.globalAlpha = Math.min(0.95, p.alpha + p.energy * 0.58);
          ctx.fillStyle = p.accentGreen ? C_GREEN : C_AMBER;
        } else {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = C_BEZEL;
        }

        const jitterX =
          p.scrambleTicks > 0 ? (Math.random() - 0.5) * 3.5 : 0;
        const jitterY =
          p.scrambleTicks > 0 ? (Math.random() - 0.5) * 2.5 : 0;

        ctx.fillText(p.text, p.x + jitterX, p.y + jitterY);
      }
      ctx.globalAlpha = 1;
    };

    resize();
    drawParticles();

    if (prefersReduced) {
      window.addEventListener("resize", resize);
      return () => {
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

            // Repel particle away and permanently nudge its drift vector slightly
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

        // Smoothly damp disturbed velocity back to drift vector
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

        // Wrap around viewport edges smoothly
        if (p.x < -80) p.x = width + 60;
        if (p.x > width + 80) p.x = -60;
        if (p.y < -24) p.y = height + 20;
        if (p.y > height + 24) p.y = -20;
      }

      drawParticles();
      rafId = window.requestAnimationFrame(step);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [prefersReduced]);

  return (
    <>
      {/* Layer 0: Broken CRT Monitor Glass Overlay (pointer-events: none) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          backgroundColor: C_BG,
          overflow: "hidden",
        }}
      >
        {/* Subtle CRT Scanlines (0.06) + Soft Bezel Vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: prefersReduced
              ? "none"
              : "repeating-linear-gradient(to bottom, transparent 0px, transparent 3px, rgba(255, 207, 123, 0.06) 3px, rgba(255, 207, 123, 0.06) 4px)",
            opacity: 0.7,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse at center, transparent 54%, rgba(10, 10, 8, 0.68) 100%)",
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
          <g stroke="#ffcf7b" strokeOpacity="0.16" fill="none" strokeLinecap="round">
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
          <g stroke="#fff8e8" strokeOpacity="0.09" fill="none" strokeWidth="0.8">
            <path d="M 1344 63 L 1226 112 L 1067 184" />
            <path d="M 1346 61 L 1282 211" />
            <path d="M 1344 63 L 1396 189" />
          </g>

          {/* Secondary subtle bottom-left stress fracture */}
          <g stroke="#ffcf7b" strokeOpacity="0.11" fill="none">
            <path d="M 28 858 L 118 790 L 195 765" strokeWidth="1" />
            <path d="M 28 858 L 82 885" strokeWidth="0.9" />
            <path d="M 118 790 L 145 732" strokeWidth="0.75" />
          </g>

          {/* Impact starburst micro-shatter */}
          <circle cx="1345" cy="62" r="4" fill="#ffcf7b" fillOpacity="0.18" />
          <circle cx="1345" cy="62" r="11" stroke="#ffcf7b" strokeOpacity="0.15" fill="none" />

          {/* Dead-pixel clusters near bezel edges */}
          <g fill="#666258" fillOpacity="0.55">
            <rect x="1332" y="54" width="4" height="4" />
            <rect x="1338" y="58" width="3" height="3" />
            <rect x="1352" y="70" width="4" height="4" />
            <rect x="18" y="210" width="3" height="3" />
            <rect x="22" y="214" width="3" height="3" />
            <rect x="1410" y="790" width="4" height="4" />
          </g>
          <g fill="#9dff7a" fillOpacity="0.22">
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
