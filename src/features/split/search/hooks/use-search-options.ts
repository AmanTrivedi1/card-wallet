import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { useSpending } from "@/features/split/spending/hooks/use-spending";
import { groupNames, peopleNames } from "@/features/split/search/utils/search-options";

export function useSearchOptions(userId: string) {
  const spending = useSpending();
  const balances = useBalances();
  const rows = spending.data ?? [];
  return {
    hasFailed: spending.isError || balances.isError,
    months: Array.from(new Set(rows.map((row) => row.month))).reverse(),
    currencies: Array.from(new Set(rows.map((row) => row.currency))),
    groups: groupNames(balances.data?.groups ?? new Map()),
    people: peopleNames(balances.data?.friends ?? new Map(), userId),
  };
}
export type SearchOptions = ReturnType<typeof useSearchOptions>;
