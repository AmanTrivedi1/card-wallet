import type { Debt, Ledger } from "@/features/split/balances/balances.schemas";
import { simplifyDebts } from "./simplify-debts";

export type Total = {
  currency: string;
  receive: number;
  owe: number;
  available: boolean;
  hasExpenses: boolean;
};

export type Breakdown = { ledger: Ledger; amount: number; hasOpenDebts?: boolean };

function checked(value: number) {
  if (!Number.isSafeInteger(value)) throw new Error("Invalid balance");
  return value;
}

function verifyDebts(ledger: Ledger, debts: Debt[]) {
  const remaining = new Map(ledger.members.map((member) => [member.id, member.net]));
  for (const { from, to, amount } of debts) {
    remaining.set(from, checked(Number(remaining.get(from)) + amount));
    remaining.set(to, checked(Number(remaining.get(to)) - amount));
  }
  if (Array.from(remaining.values()).some((value) => value !== 0)) {
    throw new Error("Unbalanced ledger");
  }
}

/** Matches the server rule for leaving: zero balance, and no single debt unless simplified. */
export function isMemberSettled(rows: Breakdown[], memberId: string) {
  return rows.every(({ ledger }) => {
    const net = ledger.members.find((member) => member.id === memberId)?.net ?? 0;
    if (net !== 0) return false;
    if (ledger.simplify_debts || !ledger.available) return true;
    return !ledger.debts.some(({ from, to }) => from === memberId || to === memberId);
  });
}

export function summarize(rows: Breakdown[]) {
  const totals = new Map<string, Total>();
  for (const { ledger, amount } of rows) {
    const { currency, available, expense_count } = ledger;
    const total = totals.get(currency) ?? {
      currency,
      receive: 0,
      owe: 0,
      available: true,
      hasExpenses: false,
    };
    total.available &&= available;
    total.hasExpenses ||= expense_count > 0;
    if (amount > 0) total.receive = checked(total.receive + amount);
    else total.owe = checked(total.owe - amount);
    totals.set(currency, total);
  }
  return Array.from(totals.values());
}

export function buildBalances(ledgers: Ledger[], userId: string) {
  const groups = new Map<string, Breakdown[]>();
  const friends = new Map<string, Breakdown[]>();
  const dashboard: Breakdown[] = [];

  for (const ledger of ledgers) {
    const me = ledger.members.find((member) => member.id === userId);
    if (!me) throw new Error("Invalid membership");

    const amounts = new Map<string, number>();
    if (ledger.available) {
      verifyDebts(ledger, ledger.debts);
      const debts = ledger.simplify_debts ? simplifyDebts(ledger.debts) : ledger.debts;
      for (const { from, to, amount } of debts) {
        if (to === userId) amounts.set(from, amount);
        if (from === userId) amounts.set(to, -amount);
      }
    }
    // Count each outstanding pair once. A zero net can still include unpaid debts.
    if (ledger.kind === "group") {
      if (!groups.has(ledger.id)) groups.set(ledger.id, []);
      groups.get(ledger.id)?.push({ ledger, amount: me.net, hasOpenDebts: amounts.size > 0 });
    }
    dashboard.push({ ledger, amount: 0 });
    for (const member of ledger.members) {
      if (member.id === userId) continue;
      const entry = { ledger, amount: amounts.get(member.id) ?? 0 };
      if (!friends.has(member.id)) friends.set(member.id, []);
      friends.get(member.id)?.push(entry);
      if (entry.amount) dashboard.push(entry);
    }
  }
  return { totals: summarize(dashboard), groups, friends };
}
