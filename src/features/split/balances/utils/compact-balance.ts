import { formatMoney } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import { openRows, openTotals, summarize, type Breakdown } from "./balances";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

type State = "open" | "even" | "settled" | "empty" | "unavailable";
type Line = { currency: Currency; net: number; state: State };

export type CompactBalance = {
  state: State;
  isDebt: boolean;
  status: string;
  amount?: string;
  more?: string;
};

function toState(available: boolean, hasExpenses: boolean, net: number, hasDebts: boolean): State {
  if (!available) return "unavailable";
  if (!hasExpenses) return "empty";
  if (net) return "open";
  return hasDebts ? "even" : "settled";
}

function toCompact([main, ...others]: Line[]): CompactBalance | undefined {
  if (!main) return undefined;
  const { currency, net, state } = main;
  const isDebt = net < 0;
  const otherDebts = others.filter((line) => line.net < 0).length;
  const balance = {
    state,
    isDebt,
    more: others.length ? messages.more(others.length, isDebt ? 0 : otherDebts) : undefined,
  };
  if (state !== "open") return { ...balance, status: messages[state] };
  return {
    ...balance,
    status: isDebt ? messages.owe : messages.receive,
    amount: formatMoney(Math.abs(net), currency),
  };
}

export function compactFriendBalance(rows: Breakdown[]) {
  return toCompact(
    openTotals(summarize(rows)).map(({ currency, available, hasExpenses, receive, owe }) => {
      const net = receive - owe;
      return { currency, net, state: toState(available, hasExpenses, net, receive > 0) };
    }),
  );
}

export function compactGroupBalance(rows: Breakdown[]) {
  return toCompact(
    openRows(rows).map(({ ledger, amount: net, hasOpenDebts }) => {
      const { currency, available, expense_count } = ledger;
      return {
        currency,
        net,
        state: toState(available, expense_count > 0, net, !!hasOpenDebts),
      };
    }),
  );
}

/** "Even overall" still has payments to make, because separate debts cancel out. */
export function canSettle(balance: CompactBalance | undefined) {
  return balance?.state === "open" || balance?.state === "even";
}
