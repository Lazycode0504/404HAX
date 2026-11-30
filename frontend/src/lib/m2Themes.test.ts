import { describe, expect, it } from "vitest";
import { M2_EN_STRINGS, translateM2 } from "./m2Strings";
import { getThemeForLevel, M2_THEMES } from "./m2Themes";

describe("m2Themes", () => {
  it("maps Level 1 -> night, Level 2 -> morning, Level 3 -> overdrive, and cycles cleanly", () => {
    expect(getThemeForLevel(1)).toBe("night");
    expect(getThemeForLevel(2)).toBe("morning");
    expect(getThemeForLevel(3)).toBe("overdrive");
    expect(getThemeForLevel(4)).toBe("night");
    expect(getThemeForLevel(5)).toBe("morning");
    expect(getThemeForLevel(6)).toBe("overdrive");
  });

  it("defines distinct high-contrast palettes for Morning White and Night CRT", () => {
    expect(M2_THEMES.night.bg).toBe("#1a1a16");
    expect(M2_THEMES.morning.bg).toBe("#f7f7f2");
    expect(M2_THEMES.morning.text).toBe("#141414");
    expect(M2_THEMES.morning.accent).toBe("#15803d");
    expect(M2_THEMES.morning.sunAccent).toBe("#d97706");
  });
});

describe("m2Strings", () => {
  it("contains exact eerie intro readout message", () => {
    expect(translateM2("intro.message")).toBe(
      "The requested destination does not exist within the known records. However, an unidentified presence has been detected beneath this entry. The Registry advises against further investigation. Curiosity, as always, remains at your own discretion."
    );
  });

  it("returns keys as fallback and exposes audio/offline/guestbook labels", () => {
    expect(M2_EN_STRINGS["error.net_online"]).toBe("[NET: ONLINE]");
    expect(M2_EN_STRINGS["error.net_offline"]).toBe("[DISK: OFFLINE MODE]");
    expect(translateM2("unknown.key")).toBe("unknown.key");
  });
});
