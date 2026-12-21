import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { Breakdown, Total } from "@/features/split/balances/utils/balances";
import { formatAmount } from "@/features/split/expenses/utils/payments";

export function money(amount: number, currency: string) {
  if (currency === "INR") return formatAmount(amount);
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    currencyDisplay: "code",
  });
  const digits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  return formatter.format(amount / 10 ** digits);
}

export function formatTotal({ currency, available, hasExpenses, receive, owe }: Total) {
  if (!available) return messages.unavailable;
  if (!hasExpenses) return messages.empty;
  if (receive === owe) return receive ? messages.even : messages.settled;
  return (
    (receive > owe ? messages.receive : messages.owe) +
    " " +
    money(Math.abs(receive - owe), currency)
  );
}

export function balanceLabel({ ledger, amount, hasOpenDebts }: Breakdown) {
  if (!ledger.available) return messages.unavailable;
  if (!ledger.expense_count) return messages.empty;
  if (!amount) return hasOpenDebts ? messages.even : messages.settled;
  return (
    (amount > 0 ? messages.receive : messages.owe) + " " + money(Math.abs(amount), ledger.currency)
  );
}
