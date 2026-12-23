import type { Currency } from "@/features/split/shared/currencies";
import { MAX_AMOUNT, parseAmount, parseDecimal } from "@/features/split/shared/money";
import type { Method, Share, SplitRule } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export const EQUAL_SPLIT: SplitRule = { method: "equal", values: {} };
export const PERCENT_DIGITS = 2;
const PERCENT_TOTAL = 10_000; // Hundredths of a percent.
const MAX_WEIGHT = 10_000;

type Allocation =
  | { shares: Share[]; error?: never; remaining?: never }
  | { error: string; remaining?: number; shares?: never };

function parseInput(method: Method, text: string, currency: Currency) {
  if (method === "equal") return 1;
  if (!text.trim()) return 0;
  if (method === "shares")
    return /^\d+$/.test(text) && Number(text) <= MAX_WEIGHT ? Number(text) : null;
  if (method === "percent") return parseDecimal(text, PERCENT_DIGITS);
  return parseAmount(text, currency);
}

export function allocateShares(
  total: number,
  currency: Currency,
  ids: string[],
  rule: SplitRule,
): Allocation {
  if (!Number.isSafeInteger(total) || total <= 0 || total > MAX_AMOUNT)
    return { error: messages.invalidAmount };
  if (!ids.length || new Set(ids).size !== ids.length)
    return { error: messages.invalidParticipants };
  const { method, values } = rule;
  const shares: Share[] = [];
  let sum = 0;
  for (const id of ids) {
    const input = parseInput(method, values[id] ?? "", currency);
    if (input === null)
      return { error: method === "shares" ? messages.badWeight : messages.badInput };
    sum += input;
    shares.push({ id, input, paise: input });
  }
  if (method === "exact")
    return sum === total ? { shares } : { error: messages.hints.exact, remaining: total - sum };
  if (method === "percent" && sum !== PERCENT_TOTAL)
    return { error: messages.hints.percent, remaining: PERCENT_TOTAL - sum };
  if (method === "shares" && !sum) return { error: messages.badWeight };
  if (method === "adjust" && sum > total)
    return { error: messages.overExtras, remaining: total - sum };

  const adjusted = method === "adjust";
  const pool = adjusted ? total - sum : total;
  const denominator = adjusted ? ids.length : sum;
  let leftover = pool;
  // The amount and weight limits keep every product within safe integer range.
  const ranked = shares.map((share) => {
    const product = pool * (adjusted ? 1 : share.input);
    const remainder = product % denominator;
    const base = (product - remainder) / denominator;
    share.paise = base + (adjusted ? share.input : 0);
    leftover -= base;
    return { share, remainder };
  });
  ranked.sort((a, b) => b.remainder - a.remainder || (a.share.id < b.share.id ? -1 : 1));
  for (const { share } of ranked.slice(0, leftover)) share.paise += 1;
  return { shares };
}

export function needsReview(rule: SplitRule, ids: string[]) {
  const keys = Object.keys(rule.values);
  return keys.length !== ids.length || ids.some((id) => !Object.hasOwn(rule.values, id));
}
