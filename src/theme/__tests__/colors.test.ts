import { ACCENT_COLORS, getColors, getThemeVariables } from "@/theme/colors";
import { DEFAULT_THEME, THEME_ACCENTS, THEME_MODES } from "@/theme/theme.types";

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

it("starts with the original dark surface and lime accent", () => {
  expect(getColors(DEFAULT_THEME)).toMatchObject({ background: "#090909", accent: "#c6f36a" });
});

describe.each(THEME_MODES)("%s appearance", (mode) => {
  it("provides 15 distinct accent shades", () => {
    expect(new Set(THEME_ACCENTS.map((accent) => ACCENT_COLORS[mode][accent])).size).toBe(15);
  });

  it.each(THEME_ACCENTS)("keeps %s native and CSS colors aligned and readable", (accent) => {
    const colors = getColors({ mode, accent });
    expect(getThemeVariables(colors)).toMatchObject({
      "--background": colors.background,
      "--muted-foreground": colors.mutedForeground,
      "--accent": ACCENT_COLORS[mode][accent],
      "--primary": colors.accent,
      "--primary-foreground": colors.primaryForeground,
      "--ring": colors.accent,
    });
    expect(contrast(colors.primary, colors.primaryForeground)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.accent, colors.accentForeground)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.accent, colors.raised)).toBeGreaterThanOrEqual(4.5);
    for (const surface of [colors.background, colors.card]) {
      for (const text of [
        colors.foreground,
        colors.mutedForeground,
        colors.accent,
        colors.destructive,
        colors.success,
      ]) {
        expect(contrast(surface, text)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
