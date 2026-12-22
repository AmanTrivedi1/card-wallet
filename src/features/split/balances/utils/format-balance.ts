import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { Breakdown, Total } from "@/features/split/balances/utils/balances";
import { formatMoney } from "@/features/split/shared/money";

/** The direction of a total. Shows both sides when money is owed each way. */
export function totalDetail({ currency, available, receive, owe }: Total) {
  if (!available) return messages.unavailable;
  if (receive && owe)
    return [
      messages.receive + " " + formatMoney(receive, currency),
      messages.owe + " " + formatMoney(owe, currency),
    ].join(" · ");
  if (receive) return messages.receive;
  return owe ? messages.owe : messages.settled;
}

export function balanceLabel({ ledger, amount, hasOpenDebts }: Breakdown) {
  if (!ledger.available) return messages.unavailable;
  if (!ledger.expense_count) return messages.empty;
  if (!amount) return hasOpenDebts ? messages.even : messages.settled;
  return (
    (amount > 0 ? messages.receive : messages.owe) +
    " " +
    formatMoney(Math.abs(amount), ledger.currency)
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
