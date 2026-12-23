import type { Breakdown, Total } from "./balances";
import { formatMoney } from "@/features/split/shared/money";
import type { Ledger } from "@/features/split/balances/balances.schemas";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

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

export function memberNames({ members }: Ledger, userId: string | undefined) {
  return new Map(members.map(({ id, name }) => [id, id === userId ? GROUP_MESSAGES.you : name]));
}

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
