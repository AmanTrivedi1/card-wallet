import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { EntryType } from "@/features/split/expenses/expenses.schemas";
import type { Payers, Payment } from "@/features/split/expenses/expenses.types";

export const MAX_PAISE = 100_000_000_000;
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatAmount(paise: number) {
  return rupees.format(paise / 100);
}

/** Plain decimal text for an amount field. Reverses `parsePaise`. */
export function toAmountInput(paise: number) {
  return Math.floor(paise / 100) + "." + String(paise % 100).padStart(2, "0");
}

export function parsePaise(input: string, limit = MAX_PAISE) {
  const text = input.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  const paise = Number(whole + fraction.padEnd(2, "0"));
  return Number.isSafeInteger(paise) && paise <= limit ? paise : null;
}

export function checkPayments(total: number, payers: Payers, activeIds: string[]) {
  const payments: Payment[] = [];
  let paid = 0;
  if (payers.mode === "single") {
    payments.push({ id: payers.id, paise: total });
    paid = total;
  } else {
    for (const [id, input] of Object.entries(payers.amounts)) {
      if (!input.trim()) continue;
      const paise = parsePaise(input);
      if (paise === null) return { error: messages.invalidPayment };
      if (!paise) continue;
      payments.push({ id, paise });
      paid += paise;
    }
  }
  if (payments.some((payment) => !activeIds.includes(payment.id))) return { error: messages.stale };
  const remaining = total - paid;
  if (remaining !== 0) return { error: messages.mismatch, remaining, paid };
  if (payers.mode === "multiple" && payments.length < 2)
    return { error: messages.selectMultiple, remaining, paid };
  return { payments, remaining, paid };
}

export function checkParticipants(ids: string[], activeIds: string[]) {
  if (!ids.length) return messages.invalidParticipants;
  if (ids.some((id) => !activeIds.includes(id))) return messages.stale;
}

/** What an entry does to one person's balance. A refund reverses a purchase. */
export function netEffect(type: EntryType, paid: number, owed: number) {
  return type === "refund" ? owed - paid : paid - owed;
}

export function entryTitle(type: EntryType, title: string) {
  return type === "refund" ? messages.refund + " · " + title : title;
}
