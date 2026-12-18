import type { PdfPage, PdfTextItem } from "@/features/statements/pdf/pdf.types";
import { TEXT_LINE_TOLERANCE } from "@/features/statements/statements.constants";

/** Text items that share a baseline, ordered left to right. */
export type TextLine = {
  page: number;
  index: number;
  y: number;
  items: PdfTextItem[];
  text: string;
};

const joinItems = (items: PdfTextItem[]) =>
  items
    .map((item) => item.text.trim())
    .filter(Boolean)
    .join(" ");

/** Rebuilds reading order: top to bottom by baseline, then left to right. */
export function toTextLines(pages: PdfPage[]): TextLine[] {
  const lines: TextLine[] = [];

  for (const page of pages) {
    const items = [...page.items].sort((a, b) => a.y - b.y || a.x - b.x);
    let current: PdfTextItem[] = [];
    let baseline = 0;

    const flush = () => {
      if (current.length === 0) {
        return;
      }
      const ordered = [...current].sort((a, b) => a.x - b.x);
      lines.push({
        page: page.number,
        index: lines.length,
        y: baseline,
        items: ordered,
        text: joinItems(ordered),
      });
      current = [];
    };

    for (const item of items) {
      if (current.length > 0 && Math.abs(item.y - baseline) > TEXT_LINE_TOLERANCE) {
        flush();
      }
      if (current.length === 0) {
        baseline = item.y;
      }
      current.push(item);
    }
    flush();
  }

  return lines;
}

export function findLineIndex(lines: TextLine[], matches: (line: TextLine) => boolean, from = 0) {
  for (let index = from; index < lines.length; index++) {
    if (matches(lines[index]!)) {
      return index;
    }
  }
  return -1;
}

/** Lower case with single spaces, for comparing against label wording. */
export function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}
