export function edgePoint(progress: number, width: number, height: number) {
  "worklet";
  const distance = progress * 2 * (width + height);
  if (distance < width) return { x: distance, y: 0 };
  if (distance < width + height) return { x: width, y: distance - width };
  if (distance < 2 * width + height) return { x: 2 * width + height - distance, y: height };
  return { x: 0, y: 2 * (width + height) - distance };
}
