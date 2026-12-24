export const THEME_MODES = ["light", "dark"] as const;
export const THEME_ACCENTS = [
  "lime",
  "blue",
  "violet",
  "gold",
  "rose",
  "orange",
  "cyan",
  "emerald",
  "coral",
  "indigo",
  "mint",
  "peach",
  "lavender",
  "slate",
  "mono",
] as const;

export const SIZE_STEPS = ["extraSmall", "small", "normal", "large", "extraLarge"] as const;
export const SIZE_CONTROLS = ["text", "buttons", "corners"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];
export type ThemeAccent = (typeof THEME_ACCENTS)[number];
export type SizeStep = (typeof SIZE_STEPS)[number];
export type SizeControl = (typeof SIZE_CONTROLS)[number];
export type ThemeSizes = Record<SizeControl, SizeStep>;
export type ThemePreference = {
  mode: ThemeMode;
  accent: ThemeAccent;
  customColor?: string;
  sizes?: ThemeSizes;
};

export const DEFAULT_THEME: ThemePreference = { mode: "dark", accent: "lime" };
export const DEFAULT_SIZES: ThemeSizes = { text: "normal", buttons: "normal", corners: "normal" };
