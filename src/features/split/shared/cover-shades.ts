import { getColors } from "@/theme/colors";
import { mixColor } from "@/theme/utils/custom-color";
import type { ThemePreference } from "@/theme/theme.types";

/** Shades of the selected theme color, dark enough behind the title for white text. */
export function getCoverShades(preference: ThemePreference) {
  // Light mode accents are too dark for a picture, so both modes use the bright one.
  const { accent } = getColors({ ...preference, mode: "dark" });
  return {
    sky: mixColor(accent, "black", 0.66),
    farHill: mixColor(accent, "black", 0.54),
    nearHill: mixColor(accent, "black", 0.42),
    shadow: mixColor(accent, "black", 0.78),
    ground: mixColor(accent, "black", 0.86),
    deep: mixColor(accent, "black", 0.3),
    main: accent,
    soft: mixColor(accent, "white", 0.45),
    glow: mixColor(accent, "white", 0.6),
    pale: mixColor(accent, "white", 0.72),
  };
}

export type CoverShades = ReturnType<typeof getCoverShades>;
export type CoverArt = (shades: CoverShades) => string;
