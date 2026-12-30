import { getColors } from "@/theme/colors";
import { THEME_MODES } from "@/theme/theme.types";
import {
  adjustAccent,
  contrastRatio,
  normalizeHex,
  readableText,
} from "@/theme/utils/custom-color";

describe("custom color input", () => {
  it.each(["ff8855", " #Ff8855 ", "#FF8855"])("normalizes %s", (value) => {
    expect(normalizeHex(value)).toBe("#FF8855");
  });
  it.each(["", "#", "123", "#00112", "#GG0011", "#FFAA0000", "##abcdef", "bright", "00000 "])(
    "rejects %p",
    (value) => {
      expect(normalizeHex(value)).toBeNull();
    },
  );
});

it("uses relative luminance to choose readable text", () => {
  expect(contrastRatio("#FFFFFF", "#000000")).toBe(21);
  expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.478, 3);
  expect(readableText("#FF8855")).toBe("#000000");
  expect(readableText("#001122")).toBe("#ffffff");
});

it("leaves readable input intact and preserves it across mode switches", () => {
  const choice = { accent: "peach", customColor: "#FF8855" } as const;
  expect(getColors({ ...choice, mode: "dark" }).accent).toBe(choice.customColor);
  expect(getColors({ ...choice, mode: "light" }).accent).not.toBe(choice.customColor);
  expect(choice.customColor).toBe("#FF8855");
});

describe.each(THEME_MODES)("custom accents in %s mode", (mode) => {
  it.each([
    "#000000",
    "#FFFFFF",
    "#777777",
    "#FF8855",
    "#00FF00",
    "#FF0000",
    "#0000FF",
    "#EEEEEE",
    "#131312",
  ])("maintains contrast for %s", (customColor) => {
    const colors = getColors({ mode, accent: "lime", customColor });
    expect(colors.primary).toBe(colors.accent);
    expect(colors.ring).toBe(colors.accent);
    expect(contrastRatio(colors.primary, colors.primaryForeground)).toBeGreaterThanOrEqual(4.5);
    for (const surface of [colors.background, colors.card, colors.raised, colors.input]) {
      expect(contrastRatio(colors.accent, surface)).toBeGreaterThanOrEqual(4.5);
    }
    expect(adjustAccent(colors.accent, colors.raised)).toBe(colors.accent);
  });
});
