import type { PdfTextItem } from "@/features/statements/pdf/pdf.types";
import { MAX_STATEMENT_TRANSACTIONS } from "@/features/statements/statements.constants";
import type { StatementTransaction } from "@/features/statements/statements.types";
import { AMOUNT_SOURCE, findAmounts, parseSignedAmount } from "@/features/statements/utils/money";
import {
  DATE_SOURCE,
  findDates,
  parseStatementDate,
} from "@/features/statements/utils/statement-date";
import { STATEMENT_END_MARKERS, TABLE_HEADER_WORDS } from "./statement-labels";
import { findMaskedLastFour } from "./statement-summary";
import { normalizeText, type TextLine } from "./text-lines";

export type StatementRow = Omit<StatementTransaction, "kind">;

/** `skippedCount` counts dated lines that could not be read as a transaction. */
export type StatementRows = {
  rows: StatementRow[];
  skippedCount: number;
};

/** Column boundaries from the table heading, in PDF units. */
type Columns = {
  categoryStart: number | null;
  amountStart: number;
};

type TableLine = {
  line: TextLine;
  columns: Columns | null;
};

/** One transaction: its date line plus the wrapped lines printed above or below it. */
type RowBlock = {
  anchor: TableLine;
  dateText: string;
  date: string;
  lines: TextLine[];
};

const DATE_AT_START = new RegExp(`^(${DATE_SOURCE})(?=\\s|$)`, "i");
const AMOUNT_AT_END = new RegExp(
  `^(.*?)\\s*(-?\\s*(?:₹|Rs\\.?|INR)?\\s*${AMOUNT_SOURCE}\\s*(?:Dr|Cr|-)?)$`,
  "i",
);
// A row's wrapped lines sit within about two line heights of its date line.
const ROW_REACH_RATIO = 2;

const joinText = (texts: string[]) =>
  texts
    .map((text) => text.trim())
    .filter(Boolean)
    .join(" ");

const textOf = (items: PdfTextItem[]) => joinText(items.map((item) => item.text));

const lineHeight = (line: TextLine) => Math.max(...line.items.map((item) => item.height));

const rightEdge = (item: PdfTextItem) => item.x + item.width;

function isTableHeader(line: TextLine) {
  const text = normalizeText(line.text);
  return (
    text.includes(TABLE_HEADER_WORDS.date) &&
    text.includes(TABLE_HEADER_WORDS.amount) &&
    findDates(line.text).length === 0 &&
    findAmounts(line.text).length === 0
  );
}

/** Values are often left-aligned under centred headings, so split halfway between headings. */
function columnsFrom(header: TextLine): Columns | null {
  const includes = (item: PdfTextItem, word: string) => normalizeText(item.text).includes(word);
  const amountIndex = header.items.reduce(
    (found, item, index) => (includes(item, TABLE_HEADER_WORDS.amount) ? index : found),
    -1,
  );
  const categoryIndex = header.items.findIndex((item) =>
    includes(item, TABLE_HEADER_WORDS.category),
  );
  const amount = header.items[amountIndex];
  const beforeAmount = header.items[amountIndex - 1];
  if (!amount || !beforeAmount) {
    return null;
  }

  const category =
    categoryIndex > 0 && categoryIndex < amountIndex ? header.items[categoryIndex] : null;
  const beforeCategory = category ? header.items[categoryIndex - 1] : null;
  return {
    categoryStart: category && beforeCategory ? (rightEdge(beforeCategory) + category.x) / 2 : null,
    amountStart: (rightEdge(beforeAmount) + amount.x) / 2,
  };
}

/** Lines inside transaction tables: after a heading, before the end marker, minus card separators. */
function collectTableLines(lines: TextLine[]): TableLine[] {
  const tableLines: TableLine[] = [];
  const firstHeader = lines.findIndex(isTableHeader);
  let columns: Columns | null = null;

  for (const line of lines.slice(Math.max(firstHeader, 0))) {
    const text = normalizeText(line.text);
    if (STATEMENT_END_MARKERS.some((marker) => text.includes(marker))) {
      break;
    }
    if (isTableHeader(line)) {
      columns = columnsFrom(line);
    } else if (!findMaskedLastFour(line.text)) {
      tableLines.push({ line, columns });
    }
  }
  return tableLines;
}

function toAnchor(tableLine: TableLine): RowBlock | null {
  const dateText = DATE_AT_START.exec(tableLine.line.text)?.[1];
  const date = dateText ? parseStatementDate(dateText) : null;
  return dateText && date ? { anchor: tableLine, dateText, date, lines: [tableLine.line] } : null;
}

/**
 * Groups lines into transactions. Every line that starts with a date anchors
 * a row; any other line joins the nearest anchor on its page, preferring the
 * one above on a tie, so text printed above or below the date stays with it.
 */
function groupRows(tableLines: TableLine[]): RowBlock[] {
  const slots = tableLines.map(toAnchor);
  const blocks = slots.filter((block): block is RowBlock => block !== null);

  const nearestOnPage = (index: number, step: -1 | 1) => {
    for (let cursor = index + step; cursor >= 0 && cursor < slots.length; cursor += step) {
      const block = slots[cursor];
      if (block) {
        return block.anchor.line.page === tableLines[index]!.line.page ? block : null;
      }
    }
    return null;
  };

  tableLines.forEach(({ line }, index) => {
    if (slots[index]) {
      return;
    }
    const distance = (block: RowBlock | null) =>
      block ? Math.abs(line.y - block.anchor.line.y) : Number.POSITIVE_INFINITY;
    const above = nearestOnPage(index, -1);
    const below = nearestOnPage(index, 1);
    const nearest = distance(above) <= distance(below) ? above : below;
    if (nearest && distance(nearest) <= lineHeight(nearest.anchor.line) * ROW_REACH_RATIO) {
      nearest.lines.push(line);
    }
  });

  return blocks;
}

/** The block's items in reading order, with the date removed from its anchor line. */
function blockItems({ anchor, dateText, lines }: RowBlock): PdfTextItem[] {
  return [...lines]
    .sort((a, b) => a.y - b.y)
    .flatMap((line) => {
      if (line !== anchor.line) {
        return line.items;
      }
      const [first, ...rest] = line.items;
      const remainder = first ? first.text.trim().slice(dateText.length).trim() : "";
      return remainder && first ? [{ ...first, text: remainder }, ...rest] : rest;
    });
}

function toRow(block: RowBlock): StatementRow | null {
  const items = blockItems(block);
  const { columns } = block.anchor;
  let description: string;
  let category: string | null = null;
  let amountText: string;

  if (columns) {
    const descriptionEnd = columns.categoryStart ?? columns.amountStart;
    description = textOf(items.filter((item) => item.x < descriptionEnd));
    if (columns.categoryStart !== null) {
      const categoryStart = columns.categoryStart;
      category =
        textOf(items.filter((item) => item.x >= categoryStart && item.x < columns.amountStart)) ||
        null;
    }
    amountText = textOf(items.filter((item) => item.x >= columns.amountStart));
  } else {
    const match = AMOUNT_AT_END.exec(textOf(items));
    description = match?.[1]?.trim() ?? "";
    amountText = match?.[2] ?? "";
  }

  const amount = parseSignedAmount(amountText);
  if (!amount || !description) {
    return null;
  }

  const { line } = block.anchor;
  return {
    id: `row-${line.index}`,
    date: block.date,
    description,
    category,
    amountPaise: amount.paise,
    direction: amount.side === "credit" ? "credit" : "debit",
    source: { page: line.page, line: line.index },
  };
}

/**
 * Finds transaction rows in any bank's table. Reading starts at the first
 * table heading when there is one and stops at an end-of-statement marker.
 */
export function readStatementRows(lines: TextLine[]): StatementRows | "tooMany" {
  const blocks = groupRows(collectTableLines(lines));
  if (blocks.length > MAX_STATEMENT_TRANSACTIONS) {
    return "tooMany";
  }

  const rows = blocks.map(toRow).filter((row): row is StatementRow => row !== null);
  return { rows, skippedCount: blocks.length - rows.length };
}
