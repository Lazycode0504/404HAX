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

  it("defines dimmed overcast Morning White tokens and CyberPookies footer tints", () => {
    expect(M2_THEMES.night.bg).toBe("#1a1a16");
    expect(M2_THEMES.night.footerText).toBe("#a88a54");

    expect(M2_THEMES.morning.bg).toBe("#cfcdd4");
    expect(M2_THEMES.morning.surfaceSolid).toBe("#dddcd4");
    expect(M2_THEMES.morning.text).toBe("#1d1d1a");
    expect(M2_THEMES.morning.accent).toBe("#166534");
    expect(M2_THEMES.morning.sunAccent).toBe("#b45309");
    expect(M2_THEMES.morning.footerText).toBe("#4a4842");

    expect(M2_THEMES.overdrive.bg).toBe("#0e1318");
    expect(M2_THEMES.overdrive.footerText).toBe("#95a5b8");
  });
});

describe("m2Strings", () => {
  it("contains exact eerie intro readout message and 8-bit audio labels", () => {
    expect(translateM2("intro.message")).toBe(
      "The requested destination does not exist within the known records. However, an unidentified presence has been detected beneath this entry. The Registry advises against further investigation. Curiosity, as always, remains at your own discretion."
    );
    expect(M2_EN_STRINGS["intro.audio_on"]).toBe("[♫ 8-BIT AUDIO: ON]");
    expect(M2_EN_STRINGS["intro.audio_off"]).toBe("[♫ 8-BIT AUDIO: OFF]");
  });

  it("returns keys as fallback and exposes offline badges", () => {
    expect(M2_EN_STRINGS["error.net_online"]).toBe("[NET: ONLINE]");
    expect(M2_EN_STRINGS["error.net_offline"]).toBe("[DISK: OFFLINE MODE]");
    expect(translateM2("unknown.key")).toBe("unknown.key");
  });
});
