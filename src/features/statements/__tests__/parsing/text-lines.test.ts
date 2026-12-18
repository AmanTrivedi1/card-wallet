import { toTextLines } from "@/features/statements/parsing/text-lines";
import type { PdfTextItem } from "@/features/statements/pdf/pdf.types";

const item = (text: string, x: number, y: number): PdfTextItem => ({
  text,
  x,
  y,
  width: 10,
  height: 8,
});

describe("toTextLines", () => {
  it("groups items on one baseline and orders them left to right", () => {
    const lines = toTextLines([
      {
        number: 1,
        width: 612,
        height: 792,
        items: [item("B", 200, 101), item("A", 50, 100), item("Next", 50, 120), item(" ", 90, 100)],
      },
      { number: 2, width: 612, height: 792, items: [item("Page two", 50, 100)] },
    ]);

    expect(lines.map(({ page, index, text }) => ({ page, index, text }))).toEqual([
      { page: 1, index: 0, text: "A B" },
      { page: 1, index: 1, text: "Next" },
      { page: 2, index: 2, text: "Page two" },
    ]);
  });
});
