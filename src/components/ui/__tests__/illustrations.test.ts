import { getColors } from "@/theme/colors";
import * as illustrations from "@/components/ui/illustrations";

it.each(Object.entries(illustrations))("%s follows the selected theme", (_name, draw) => {
  for (const mode of ["dark", "light"] as const) {
    const colors = getColors({ mode, accent: "violet" });
    const svg = draw(colors);
    expect(svg).toMatch(/^<svg viewBox="0 0 240 160".*<\/svg>$/s);
    expect(svg).toContain(colors.accent);
    expect(svg).not.toMatch(/undefined|NaN/);
  }
});
