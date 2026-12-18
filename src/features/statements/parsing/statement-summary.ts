import type { PdfTextItem } from "@/features/statements/pdf/pdf.types";
import type { StatementLedger } from "@/features/statements/statements.types";
import { findAmounts, toBalancePaise, type SignedAmount } from "@/features/statements/utils/money";
import { findDates } from "@/features/statements/utils/statement-date";
import {
  LEDGER_FIELD_LABELS,
  LEDGER_LABELS,
  STATEMENT_ISSUERS,
  SUMMARY_LABELS,
  type LedgerSide,
  type SummaryField,
} from "./statement-labels";
import { normalizeText, type TextLine } from "./text-lines";

export type StatementSummary = {
  issuerName: string | null;
  cardLastFour: string;
  periodStart: string | null;
  periodEnd: string;
  statementDate: string;
  dueDate: string;
  totalDuePaise: number;
  minimumDuePaise: number | null;
  ledger: StatementLedger | null;
};

type LabelList = readonly string[];

type LabelHit = {
  line: TextLine;
  item: PdfTextItem;
  inlineValue: string;
};

// A value sits on the label's line or in the same column on the next few lines.
const VALUE_SEARCH_LINES = 3;
const MAX_VALUE_DROP = 40;
// "Label: value" printed side by side; anything further right belongs to another panel.
const MAX_INLINE_GAP = 24;
const MIN_MASK_CHARACTERS = 2;
const MASKED_CARD_CANDIDATE = /[\dXx*][\dXx* -]{8,24}\d{4}\b/g;
const LABEL_SEPARATOR = /^[\s:.\-–]+/;
const ALL_SUMMARY_LABELS: readonly string[] = Object.values(SUMMARY_LABELS).flat();

/** The text after `label` when `text` starts with it as whole words, otherwise `null`. */
function textAfterLabel(text: string, label: string): string | null {
  const normalized = normalizeText(text);
  if (!normalized.startsWith(label)) {
    return null;
  }
  const rest = normalized.slice(label.length);
  return rest === "" || LABEL_SEPARATOR.test(rest) ? rest.replace(LABEL_SEPARATOR, "") : null;
}

const isLabel = (text: string) =>
  ALL_SUMMARY_LABELS.some((label) => textAfterLabel(text, label) !== null);

/** Every place one of the labels appears, most specific wording first. */
function findLabelHits(lines: TextLine[], labels: LabelList): LabelHit[] {
  const hits: LabelHit[] = [];
  for (const label of labels) {
    for (const line of lines) {
      for (const item of line.items) {
        const inlineValue = textAfterLabel(item.text, label);
        if (inlineValue !== null) {
          hits.push({ line, item, inlineValue });
        }
      }
    }
  }
  return hits;
}

const overlapsColumn = (item: PdfTextItem, column: PdfTextItem) =>
  item.x < column.x + column.width && column.x < item.x + item.width;

const centerDistance = (item: PdfTextItem, column: PdfTextItem) =>
  Math.abs(item.x + item.width / 2 - (column.x + column.width / 2));

/** Possible value texts for a label: inline, next to it, then below it in its column. */
function valueCandidates(lines: TextLine[], { line, item, inlineValue }: LabelHit): string[] {
  const candidates = inlineValue ? [inlineValue] : [];
  const next = line.items[line.items.indexOf(item) + 1];
  if (next && next.x - (item.x + item.width) <= MAX_INLINE_GAP && !isLabel(next.text)) {
    candidates.push(next.text);
  }

  for (const below of lines.slice(line.index + 1, line.index + 1 + VALUE_SEARCH_LINES)) {
    if (below.page !== line.page || below.y - line.y > MAX_VALUE_DROP) {
      break;
    }
    const [closest] = below.items
      .filter((candidate) => overlapsColumn(candidate, item))
      .sort((a, b) => centerDistance(a, item) - centerDistance(b, item));
    if (closest) {
      candidates.push(closest.text);
    }
  }
  return candidates;
}

function readLabelled<T>(
  lines: TextLine[],
  labels: LabelList,
  parse: (text: string) => T | null,
): T | null {
  for (const hit of findLabelHits(lines, labels)) {
    for (const candidate of valueCandidates(lines, hit)) {
      const value = parse(candidate);
      if (value !== null) {
        return value;
      }
    }
  }
  return null;
}

const readField = <T>(lines: TextLine[], field: SummaryField, parse: (text: string) => T | null) =>
  readLabelled(lines, SUMMARY_LABELS[field], parse);

/** Last four digits of a masked number such as "4375 XXXX XXXX 1234" or "0370987*****6187". */
export function findMaskedLastFour(text: string): string | null {
  for (const [candidate] of text.matchAll(MASKED_CARD_CANDIDATE)) {
    const maskCount = candidate.match(/[Xx*]/g)?.length ?? 0;
    if (maskCount >= MIN_MASK_CHARACTERS) {
      return candidate.slice(-4);
    }
  }
  return null;
}

const firstDate = (text: string) => findDates(text)[0] ?? null;
const firstAmount = (text: string): SignedAmount | null => findAmounts(text)[0] ?? null;
const dateRange = (text: string) => {
  const [start, end] = findDates(text);
  return start && end ? { start, end } : null;
};

/** Ledger labels in reading order, preferring the longest wording at each position. */
function findLedgerSides(text: string): LedgerSide[] {
  const labels = [...LEDGER_LABELS].sort((a, b) => b.label.length - a.label.length);
  const isWordEdge = (character: string | undefined) => !character || !/[a-z]/.test(character);
  const sides: LedgerSide[] = [];

  for (let index = 0; index < text.length; index++) {
    const match = isWordEdge(text[index - 1])
      ? labels.find(
          ({ label }) => text.startsWith(label, index) && isWordEdge(text[index + label.length]),
        )
      : undefined;
    if (match) {
      sides.push(match.side);
      index += match.label.length - 1;
    }
  }
  return sides;
}

/** The balance row: previous balance, credits and debits, then the closing balance. */
function readLedgerRow(lines: TextLine[]): StatementLedger | null {
  for (const header of lines) {
    const sides = findLedgerSides(normalizeText(header.text));
    if (sides[0] !== "opening" || sides.at(-1) !== "closing" || sides.length < 3) {
      continue;
    }

    for (const below of lines.slice(header.index + 1, header.index + 1 + VALUE_SEARCH_LINES)) {
      const amounts = findAmounts(below.text);
      if (below.page !== header.page || amounts.length !== sides.length) {
        continue;
      }

      const total = (side: LedgerSide, toPaise: (amount: SignedAmount) => number) =>
        amounts.reduce(
          (sum, amount, index) => (sides[index] === side ? sum + toPaise(amount) : sum),
          0,
        );
      return {
        openingPaise: total("opening", toBalancePaise),
        creditsPaise: total("credit", (amount) => amount.paise),
        debitsPaise: total("debit", (amount) => amount.paise),
        closingPaise: total("closing", toBalancePaise),
      };
    }
  }
  return null;
}

/** The same facts printed as a list, e.g. "Previous Balance: Rs. 4,000.00 Dr". Closing is the total due. */
function readLedgerList(lines: TextLine[], closingPaise: number): StatementLedger | null {
  const opening = readLabelled(lines, LEDGER_FIELD_LABELS.opening, firstAmount);
  const debits = readLabelled(lines, LEDGER_FIELD_LABELS.debits, firstAmount);
  const credits = readLabelled(lines, LEDGER_FIELD_LABELS.credits, firstAmount);
  if (!opening || !debits || !credits) {
    return null;
  }

  return {
    openingPaise: toBalancePaise(opening),
    debitsPaise: debits.paise,
    creditsPaise: credits.paise,
    closingPaise,
  };
}

function findIssuer(lines: TextLine[]): string | null {
  const issuer = STATEMENT_ISSUERS.find(({ pattern }) =>
    lines.some((line) => pattern.test(line.text)),
  );
  return issuer?.name ?? null;
}

function findCardLastFour(lines: TextLine[]): string | null {
  return (
    readField(lines, "cardNumber", findMaskedLastFour) ??
    lines.map((line) => findMaskedLastFour(line.text)).find(Boolean) ??
    null
  );
}

/**
 * Reads the facts every card statement prints, whatever the bank. Returns
 * `null` when a required one (card, due date, total due, statement date) is missing.
 */
export function readStatementSummary(lines: TextLine[]): StatementSummary | null {
  const cardLastFour = findCardLastFour(lines);
  const dueDate = readField(lines, "dueDate", firstDate);
  const totalDue = readField(lines, "totalDue", firstAmount);
  const period = readField(lines, "period", dateRange);
  const statementDate = readField(lines, "statementDate", firstDate) ?? period?.end ?? null;

  if (!cardLastFour || !dueDate || !totalDue || !statementDate) {
    return null;
  }

  const totalDuePaise = toBalancePaise(totalDue);
  return {
    issuerName: findIssuer(lines),
    cardLastFour,
    periodStart: period?.start ?? null,
    periodEnd: period?.end ?? statementDate,
    statementDate,
    dueDate,
    totalDuePaise,
    minimumDuePaise: readField(lines, "minimumDue", firstAmount)?.paise ?? null,
    ledger: readLedgerRow(lines) ?? readLedgerList(lines, totalDuePaise),
  };
}
