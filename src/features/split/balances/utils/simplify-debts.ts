import type { Debt } from "@/features/split/balances/balances.schemas";

// Keep unrelated sets of people separate, even within one group.
export function simplifyDebts(debts: Debt[]) {
  const neighbors = new Map<string, Set<string>>();
  const outgoing = new Map<string, Debt[]>();
  for (const debt of debts) {
    const { from, to } = debt;
    if (!neighbors.has(from)) neighbors.set(from, new Set());
    if (!neighbors.has(to)) neighbors.set(to, new Set());
    neighbors.get(from)?.add(to);
    neighbors.get(to)?.add(from);
    if (!outgoing.has(from)) outgoing.set(from, []);
    outgoing.get(from)?.push(debt);
  }

  const result: Debt[] = [];
  const visited = new Set<string>();
  for (const id of neighbors.keys()) {
    if (visited.has(id)) continue;
    const pending = [id];
    const connected: Debt[] = [];
    for (const person of pending) {
      if (visited.has(person)) continue;
      visited.add(person);
      connected.push(...(outgoing.get(person) ?? []));
      pending.push(...(neighbors.get(person) ?? []));
    }
    const simpler = matchBalances(connected);
    result.push(...(simpler.length < connected.length ? simpler : connected));
  }
  return result;
}

function matchBalances(debts: Debt[]) {
  const net = new Map<string, number>();
  for (const { from, to, amount } of debts) {
    net.set(from, (net.get(from) ?? 0) - amount);
    net.set(to, (net.get(to) ?? 0) + amount);
  }
  const people = Array.from(net, ([id, amount]) => ({ id, amount })).sort(
    (a, b) => Math.abs(b.amount) - Math.abs(a.amount) || (a.id < b.id ? -1 : 1),
  );
  const creditors = people.filter((person) => person.amount > 0);
  const transfers: Debt[] = [];
  let index = 0;
  for (const debtor of people.filter((person) => person.amount < 0)) {
    while (debtor.amount < 0) {
      const creditor = creditors[index];
      const amount = Math.min(-debtor.amount, creditor.amount);
      transfers.push({ from: debtor.id, to: creditor.id, amount });
      debtor.amount += amount;
      creditor.amount -= amount;
      if (!creditor.amount) index++;
    }
  }
  return transfers;
}
