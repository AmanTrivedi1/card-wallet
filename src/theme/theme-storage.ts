import { z } from "zod";
import * as SecureStore from "expo-secure-store";
import { normalizeHex } from "@/theme/utils/custom-color";
import {
  DEFAULT_THEME,
  THEME_ACCENTS,
  THEME_MODES,
  SIZE_STEPS,
  type ThemePreference,
} from "./theme.types";

const STORAGE_KEY = "card-wallet.appearance";
const sizeSchema = z.enum(SIZE_STEPS);
const preferenceSchema = z.object({
  mode: z.enum(THEME_MODES),
  accent: z.enum(THEME_ACCENTS).catch(DEFAULT_THEME.accent),
  customColor: z.string().transform(normalizeHex).pipe(z.string()).optional(),
  sizes: z
    .object({ text: sizeSchema, buttons: sizeSchema, corners: sizeSchema })
    .optional()
    .catch(undefined),
});

export async function loadTheme(): Promise<ThemePreference> {
  try {
    const raw = await SecureStore.getItemAsync(STORAGE_KEY);
    return raw ? preferenceSchema.parse(JSON.parse(raw)) : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(preference: ThemePreference) {
  return SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(preference));
}
