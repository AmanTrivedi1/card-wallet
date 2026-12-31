import { DEFAULT_SIZES, type SizeStep, type ThemeSizes } from "./theme.types";

const TEXT_SCALE: Record<SizeStep, number> = {
  extraSmall: 0.9,
  small: 0.95,
  normal: 1,
  large: 1.07,
  extraLarge: 1.14,
};
const BUTTON_GROWTH: Record<SizeStep, number> = {
  extraSmall: -4,
  small: -2,
  normal: 0,
  large: 4,
  extraLarge: 10,
};
const RADIUS_SCALE: Record<SizeStep, number> = {
  extraSmall: 0.25,
  small: 0.6,
  normal: 1,
  large: 1.25,
  extraLarge: 1.5,
};

/** The sample cards on the welcome page have a fixed size, so their text does too. */
export const ARTWORK_SIZE_VARIABLES = { "--text-scale": TEXT_SCALE.normal };

export function getSizeVariables({ text, buttons, corners }: ThemeSizes = DEFAULT_SIZES) {
  return {
    "--text-scale": TEXT_SCALE[text],
    "--button-growth": BUTTON_GROWTH[buttons],
    "--radius-scale": RADIUS_SCALE[corners],
  };
}
