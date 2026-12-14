const MIN_CONTRAST = 4.5;

export function normalizeHex(input: string): string | null {
  const match = /^#?([0-9a-f]{6})$/i.exec(input.trim());
  return match ? `#${match[1]!.toUpperCase()}` : null;
}

function channels(hex: string) {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function readableText(hex: string) {
  return contrastRatio(hex, "#000000") >= contrastRatio(hex, "#ffffff") ? "#000000" : "#ffffff";
}

// Search for the smallest blend toward white or black that meets text contrast.
export function adjustAccent(hex: string, surface: string) {
  if (contrastRatio(hex, surface) >= MIN_CONTRAST) return hex;
  const target = readableText(surface) === "#ffffff" ? 255 : 0;
  const rgb = channels(hex);
  const blend = (step: number) =>
    "#" +
    rgb
      .map((channel) =>
        Math.round(channel + ((target - channel) * step) / 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase();
  let low = 1;
  let high = 255;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (contrastRatio(blend(mid), surface) >= MIN_CONTRAST) high = mid;
    else low = mid + 1;
  }
  return blend(low);
}
