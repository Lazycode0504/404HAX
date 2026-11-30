// src/lib/m2Themes.ts
// Single source of truth for Insert Disk 404 visual themes across Levels 1, 2, 3+.
// Preserves >7:1 WCAG contrast on all readable text tokens.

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
  // Level 2 (and Tier 2 cycle): Morning Daylight White Theme
  morning: {
    id: "morning",
    label: "MORNING WHITE",
    bg: "#f7f7f2",
    surface: "rgba(247, 247, 242, 0.94)",
    surfaceSolid: "#f7f7f2",
    text: "#141414",
    muted: "#52524c",
    border: "#141414",
    accent: "#15803d",
    accentText: "#0d4f24", // >8:1 contrast against #f7f7f2
    sunAccent: "#d97706",
    shadow: "#141414",
    crackStroke: "#2b2b26",
    crackOpacity: 0.17,
    crackGlint: "#ffffff",
    scanlineRgba: "rgba(20, 20, 20, 0.035)",
    vignetteRgba: "rgba(20, 20, 20, 0.09)",
    particleCalm: "#64748b",
    particleActive: ["#1d4ed8", "#b91c1c", "#d97706"],
    dangerStroke: "#141414",
    dangerFill: "#f7f7f2",
  },
  // Level 3+ (and Tier 3 cycle): Dusk / Overdrive Slate-Amber
  overdrive: {
    id: "overdrive",
    label: "OVERDRIVE",
    bg: "#0e1318",
    surface: "rgba(14, 19, 24, 0.92)",
    surfaceSolid: "#0e1318",
    text: "#ffcf7b",
    muted: "#74889c",
    border: "#5f7185",
    accent: "#9dff7a",
    accentText: "#9dff7a",
    sunAccent: "#ff8c42",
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
