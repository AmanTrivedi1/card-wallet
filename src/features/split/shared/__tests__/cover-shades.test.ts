import { THEME_ACCENTS } from "@/theme/theme.types";
import { contrastRatio, mixColor } from "@/theme/utils/custom-color";
import { getCoverShades } from "@/features/split/shared/cover-shades";

// Matches the bg-black/20 layer over the picture in LedgerCover.
const OVERLAY = 0.2;
const themes = [
  ...THEME_ACCENTS.map((accent) => ({ name: accent as string, accent, customColor: undefined })),
  ...["#FFFFFF", "#000000", "#FFFF00", "#0000FF"].map((customColor) => ({
    name: customColor,
    accent: "lime" as const,
    customColor,
  })),
];

it.each(themes)("keeps white text readable on $name hills", ({ accent, customColor }) => {
  const shades = getCoverShades({ mode: "dark", accent, customColor });
  for (const shade of [shades.sky, shades.farHill, shades.nearHill, shades.ground]) {
    const behindText = mixColor(shade, "black", OVERLAY);
    expect(contrastRatio("#FFFFFF", behindText)).toBeGreaterThanOrEqual(4.5);
  }
});

it("changes with the theme color and looks the same in light and dark mode", () => {
  const gold = getCoverShades({ mode: "dark", accent: "gold" });
  expect(getCoverShades({ mode: "light", accent: "gold" })).toEqual(gold);
  expect(getCoverShades({ mode: "dark", accent: "blue" })).not.toEqual(gold);
});
