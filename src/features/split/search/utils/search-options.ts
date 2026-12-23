import { formatMonth } from "@/features/split/shared/expense-month";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { DIRECT, type SearchFilters } from "@/features/split/search/search.schemas";
import { SEARCH_MESSAGES as messages } from "@/features/split/search/search.messages";

export const NO_FILTERS: SearchFilters = {
  month: null,
  category: null,
  group: null,
  currency: null,
  payer: null,
  minimum: null,
};

export function monthLabel(month: string) {
  return formatMonth(month + "-01");
}

export function groupNames(groups: Map<string, Breakdown[]>) {
  return new Map(Array.from(groups, ([id, [row]]) => [id, row?.ledger.name ?? ""]));
}

export function peopleNames(friends: Map<string, Breakdown[]>, userId: string) {
  const names = new Map([[userId, messages.you as string]]);
  for (const [id, rows] of friends) {
    const person = rows[0]?.ledger.members.find((member) => member.id === id);
    if (person) names.set(id, person.name);
  }
  return names;
}

export function toOptions(names: Map<string, string>) {
  return Array.from(names, ([id, label]) => ({ id, label }));
}

export function describeFilters(
  { month, category, group, currency, payer, minimum }: SearchFilters,
  groups: Map<string, string>,
  people: Map<string, string>,
) {
  const parts = [
    group && (group === DIRECT ? messages.direct : (groups.get(group) ?? messages.selectedGroup)),
    category && EXPENSE_MESSAGES.categories[category],
    month && monthLabel(month),
    payer && messages.paidBy(people.get(payer) ?? ""),
    currency,
    minimum && messages.from(minimum),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}
