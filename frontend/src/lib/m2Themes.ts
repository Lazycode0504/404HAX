// src/lib/m2Themes.ts
// Single source of truth for Insert Disk 404 visual themes across Levels 1, 2, 3+.
// Level 2 uses a dimmed, low-glare overcast Morning White palette (no blinding #ffffff).

export type M2ThemeId = "night" | "morning" | "overdrive";

export interface M2ThemePalette {
  id: M2ThemeId;
  label: string;
  bg: string;
  surface: string;
  surfaceSolid: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
  sunAccent: string;
  footerText: string;
  shadow: string;
  crackStroke: string;
  crackOpacity: number;
  crackGlint: string;
  scanlineRgba: string;
  vignetteRgba: string;
  particleCalm: string;
  particleActive: [string, string, string];
  dangerStroke: string;
  dangerFill: string;
}

export const M2_THEMES: Record<M2ThemeId, M2ThemePalette> = {
  // Level 1 (and Tier 1 cycle): Late-1980s Night Amber CRT
  night: {
    id: "night",
    label: "NIGHT CRT",
    bg: "#1a1a16",
    surface: "rgba(26, 26, 22, 0.90)",
    surfaceSolid: "#1a1a16",
    text: "#ffcf7b",
    muted: "#666258",
    border: "#666258",
    accent: "#9dff7a",
    accentText: "#9dff7a",
    sunAccent: "#ffcf7b",
    footerText: "#a88a54",
    shadow: "#666258",
    crackStroke: "#ffcf7b",
    crackOpacity: 0.16,
    crackGlint: "#fff8e8",
    scanlineRgba: "rgba(255, 207, 123, 0.06)",
    vignetteRgba: "rgba(10, 10, 8, 0.68)",
    particleCalm: "#666258",
    particleActive: ["#ffcf7b", "#9dff7a", "#ffe6b3"],
    dangerStroke: "#ffcf7b",
    dangerFill: "#1a1a16",
  },
  // Level 2 (and Tier 2 cycle): Dimmed / Low-Brightness Overcast Morning White
  morning: {
    id: "morning",
    label: "DIM MORNING WHITE",
    bg: "#cfcdd4",
    surface: "rgba(221, 220, 212, 0.94)",
    surfaceSolid: "#dddcd4",
    text: "#1d1d1a",
    muted: "#55534c",
    border: "#1d1d1a",
    accent: "#166534",
    accentText: "#0f3f21", // >8.5:1 WCAG AAA contrast on #dddcd4 / #cfcdd4
    sunAccent: "#b45309",
    footerText: "#4a4842",
    shadow: "#55534c",
    crackStroke: "#2c2b27",
    crackOpacity: 0.18,
    crackGlint: "#e8e7e0",
    scanlineRgba: "rgba(29, 29, 26, 0.045)",
    vignetteRgba: "rgba(29, 29, 26, 0.14)",
    particleCalm: "#55534c",
    particleActive: ["#b45309", "#0f766e", "#1d1d1a"],
    dangerStroke: "#1d1d1a",
    dangerFill: "#dddcd4",
  },
  // Level 3+ (and Tier 3 cycle): Haunted Dusk / Overdrive Slate
  overdrive: {
    id: "overdrive",
    label: "HAUNTED DUSK",
    bg: "#0e1318",
    surface: "rgba(14, 19, 24, 0.92)",
    surfaceSolid: "#0e1318",
    text: "#ffcf7b",
    muted: "#74889c",
    border: "#5f7185",
    accent: "#9dff7a",
    accentText: "#9dff7a",
    sunAccent: "#ff8c42",
    footerText: "#95a5b8",
    shadow: "#5f7185",
    crackStroke: "#ff8c42",
    crackOpacity: 0.19,
    crackGlint: "#dbeafe",
    scanlineRgba: "rgba(157, 255, 122, 0.05)",
    vignetteRgba: "rgba(4, 8, 12, 0.72)",
    particleCalm: "#526478",
    particleActive: ["#ff8c42", "#9dff7a", "#ffcf7b"],
    dangerStroke: "#ff8c42",
    dangerFill: "#0e1318",
  },
};

export function getThemeForLevel(level: number): M2ThemeId {
  const safeLevel = Math.max(1, Math.floor(level));
  const mod = (safeLevel - 1) % 3;
  if (mod === 0) return "night";
  if (mod === 1) return "morning";
  return "overdrive";
}
