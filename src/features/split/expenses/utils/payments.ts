import { parseAmount } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import type { EntryType } from "@/features/split/expenses/expenses.schemas";
import type { Payers, Payment } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function checkPayments(
  total: number,
  currency: Currency,
  payers: Payers,
  activeIds: string[],
) {
  const payments: Payment[] = [];
  let paid = 0;
  if (payers.mode === "single") {
    payments.push({ id: payers.id, paise: total });
    paid = total;
  } else {
    for (const [id, input] of Object.entries(payers.amounts)) {
      if (!input.trim()) continue;
      const paise = parseAmount(input, currency);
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

export function netEffect(type: EntryType, paid: number, owed: number) {
  return type === "refund" ? owed - paid : paid - owed;
}

export function entryTitle(type: EntryType, title: string) {
  return type === "refund" ? messages.refund + " · " + title : title;
}
