import type { ThemePreference } from "./theme.types";
import { adjustAccent, readableText } from "@/theme/utils/custom-color";

const bases = {
  dark: {
    background: "#090909",
    foreground: "#f5f5f0",
    card: "#141414",
    popover: "#191919",
    secondary: "#202020",
    secondaryForeground: "#eaeae5",
    mutedForeground: "#a1a1a1",
    destructive: "#f07878",
    success: "#a5d96a",
    border: "rgba(255,255,255,0.08)",
    borderStrong: "rgba(255,255,255,0.14)",
    placeholder: "#909090",
    raised: "#242424",
    track: "#292929",
    trackStrong: "#3a3a3a",
    primaryForeground: "#101010",
  },
  light: {
    background: "#f5f6f8",
    foreground: "#16171a",
    card: "#ffffff",
    popover: "#f0f1f4",
    secondary: "#e8eaef",
    secondaryForeground: "#26272c",
    mutedForeground: "#565961",
    destructive: "#b52632",
    success: "#17683c",
    border: "rgba(18,24,34,0.12)",
    borderStrong: "rgba(18,24,34,0.22)",
    placeholder: "#696b73",
    raised: "#eceef3",
    track: "#dedfe4",
    trackStrong: "#c9cbd2",
    primaryForeground: "#ffffff",
  },
};

/** The same in both modes. */
const FIXED_COLORS = {
  // Group covers, sheet backdrops and other artwork stay dark in light mode too.
  onArtwork: "#ffffff",
  scrim: "#000000",
  // Circles behind expense category icons. Use them at 15% opacity.
  tintOrange: "#ff8904",
  tintPurple: "#c27aff",
  tintPink: "#fb64b6",
  tintRose: "#ff637e",
  tintBlue: "#51a2ff",
};

export const ACCENT_COLORS = {
  dark: {
    lime: "#c6f36a",
    blue: "#78b7ff",
    violet: "#bd9aff",
    gold: "#ffcf54",
    rose: "#ff86b7",
    orange: "#ff985c",
    cyan: "#55ddef",
    emerald: "#50dca0",
    coral: "#ff817b",
    indigo: "#929eff",
    mint: "#a2f5d9",
    peach: "#ffc8a4",
    lavender: "#dfc6ff",
    slate: "#a4b6cd",
    mono: "#f5f5f5",
  },
  light: {
    lime: "#487400",
    blue: "#1656ce",
    violet: "#7139bd",
    gold: "#895600",
    rose: "#bb225e",
    orange: "#b44008",
    cyan: "#006e82",
    emerald: "#04734c",
    coral: "#c82e38",
    indigo: "#3f42b8",
    mint: "#007166",
    peach: "#9d5135",
    lavender: "#8050aa",
    slate: "#52647b",
    mono: "#171717",
  },
} satisfies Record<ThemePreference["mode"], Record<ThemePreference["accent"], string>>;

export function getColors({ mode, accent, customColor }: ThemePreference) {
  const base = bases[mode];
  // Raised surfaces have the least contrast with accent text in both palettes.
  const highlight = customColor
    ? adjustAccent(customColor, base.raised)
    : ACCENT_COLORS[mode][accent];
  const primaryForeground = customColor ? readableText(highlight) : base.primaryForeground;
  return {
    ...base,
    ...FIXED_COLORS,
    cardForeground: base.foreground,
    popoverForeground: base.foreground,
    muted: base.popover,
    input: base.popover,
    primary: highlight,
    accent: highlight,
    primaryForeground,
    accentForeground: primaryForeground,
    ring: highlight,
  };
}

export type ThemeColors = ReturnType<typeof getColors>;

export function getThemeVariables(colors: ThemeColors) {
  const variables: Record<`--${string}`, string> = {};
  for (const [name, value] of Object.entries(colors)) {
    const token = name.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
    variables[`--${token}`] = value;
  }
  return variables;
}

/**
 * Categorical chart colors in a fixed, colour-blind-checked order (validated
 * against the card surfaces of each mode). Assign by entity, never by rank, and
 * always show names and values beside them: several light steps sit below 3:1.
 */
export const CHART_SERIES_COLORS = {
  light: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2"],
  dark: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef"],
} as const satisfies Record<ThemePreference["mode"], readonly string[]>;
