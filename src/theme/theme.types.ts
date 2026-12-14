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

export type ThemeMode = (typeof THEME_MODES)[number];
export type ThemeAccent = (typeof THEME_ACCENTS)[number];
export type ThemePreference = { mode: ThemeMode; accent: ThemeAccent; customColor?: string };

export const DEFAULT_THEME: ThemePreference = { mode: "dark", accent: "lime" };
