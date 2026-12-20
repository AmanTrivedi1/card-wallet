import type { CameraLine, ScanMode, TextBounds } from "./camera.types";

type DigitRow = { digits: string; bounds: TextBounds; index: number };

const FOUR_DIGITS = /^\d{4}$/;
const TRAILING_OCR_MARK = /[.,:;*|·•-]$/;
const STACK_SIZE = 4;

function digitRow(line: CameraLine, index: number): DigitRow | null {
  const text = line.text.trim();
  const group = /^\d{4}\s+(?:EXP|VALID|CVV|CVC|SEC|\d{2}\s*\/)/i.test(text)
    ? line.elements[0]
    : line;
  if (!group?.bounds || group.bounds.width <= 0 || group.bounds.height <= 0) return null;
  const digits = group.text.replace(/\s+/g, "").replace(TRAILING_OCR_MARK, "");
  return FOUR_DIGITS.test(digits) ? { digits, bounds: group.bounds, index } : null;
}

function sameColumn(a: TextBounds, b: TextBounds): boolean {
  const width = Math.min(a.width, b.width);
  return Math.abs(a.x - b.x) <= width / 2 && Math.max(a.width, b.width) <= width * 1.5;
}

function evenlyStacked(rows: DigitRow[]): boolean {
  const step = (rows[STACK_SIZE - 1].bounds.y - rows[0].bounds.y) / (STACK_SIZE - 1);
  return rows.slice(1).every(({ bounds }, index) => {
    const previous = rows[index].bounds;
    const gap = bounds.y - previous.y;
    const height = (bounds.height + previous.height) / 2;
    return gap >= height * 0.75 && gap <= height * 4 && Math.abs(gap - step) <= step / 2;
  });
}

function fitsHorizontalLayout(rows: DigitRow[]): boolean {
  let bands = 0;
  let previous: TextBounds | undefined;
  for (const { bounds } of rows) {
    if (!previous || bounds.y - previous.y > Math.min(previous.height, bounds.height) / 2) {
      previous = bounds;
      bands++;
    }
  }
  return bands <= 2;
}

export function orderCardNumberLines(
  lines: CameraLine[],
  mode: ScanMode,
): { lines: string[]; verticalNumber?: string } | null {
  const result = lines.map((line) => line.text);
  const rows = lines.map(digitRow).filter((row) => row !== null);
  if (rows.length < STACK_SIZE) return mode === "vertical" ? null : { lines: result };

  rows.sort((a, b) => a.bounds.y - b.bounds.y);
  const used = new Set<number>();
  let verticalNumber: string | undefined;
  for (const row of rows) {
    if (used.has(row.index)) continue;
    const column = rows.filter((other) => sameColumn(row.bounds, other.bounds));
    if (column.length !== STACK_SIZE) continue;
    if (!evenlyStacked(column)) continue;
    if (column.some((item) => used.has(item.index))) return null;
    for (const item of column) {
      used.add(item.index);
      result[item.index] = "";
    }
    verticalNumber = column.map((item) => item.digits).join("");
    result[column[0].index] = verticalNumber;
  }
  if (mode === "vertical") {
    if (used.size !== STACK_SIZE || !verticalNumber) return null;
    return { lines: result, verticalNumber };
  }
  const remaining = rows.filter((row) => !used.has(row.index));
  if (remaining.length >= STACK_SIZE && !fitsHorizontalLayout(remaining)) return null;
  return { lines: result };
}
