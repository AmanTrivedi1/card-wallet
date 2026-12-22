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

/** Where a friend's balance comes from: the shared group, a count of groups, or outside groups. */
export function sharedGroupsLabel(rows: Breakdown[]) {
  // A ledger has one row per currency, so count each group once.
  const names = new Map(
    rows
      .filter(({ ledger }) => ledger.kind === "group")
      .map(({ ledger }) => [ledger.id, ledger.name]),
  );
  if (names.size > 1) return names.size + " " + messages.groups;
  const [name = messages.direct] = names.values();
  return name;
}
