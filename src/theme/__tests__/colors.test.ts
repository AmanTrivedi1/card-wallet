import { contrastRatio } from "@/theme/utils/custom-color";
import { ACCENT_COLORS, getColors, getThemeVariables } from "@/theme/colors";
import { DEFAULT_THEME, THEME_ACCENTS, THEME_MODES } from "@/theme/theme.types";

it("starts with the original dark surface and lime accent", () => {
  expect(getColors(DEFAULT_THEME)).toMatchObject({ background: "#090909", accent: "#c6f36a" });
});

describe.each(THEME_MODES)("%s appearance", (mode) => {
  it("provides distinct accent shades", () => {
    expect(new Set(THEME_ACCENTS.map((accent) => ACCENT_COLORS[mode][accent])).size).toBe(
      THEME_ACCENTS.length,
    );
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
    expect(contrastRatio(colors.primary, colors.primaryForeground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.accent, colors.accentForeground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.accent, colors.raised)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.toast, colors.toastForeground)).toBeGreaterThanOrEqual(4.5);
    for (const surface of [colors.background, colors.card]) {
      for (const text of [
        colors.foreground,
        colors.mutedForeground,
        colors.accent,
        colors.destructive,
        colors.success,
      ]) {
        expect(contrastRatio(surface, text)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
