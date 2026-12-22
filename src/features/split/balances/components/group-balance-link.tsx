import { router } from "expo-router";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { BalanceStrip } from "./balance-strip";

export type GroupBalanceLinkProps = { groupId: string };
export function GroupBalanceLink({ groupId }: GroupBalanceLinkProps) {
  const query = useBalances();
  const rows = query.data?.groups.get(groupId);
  return (
    <BalanceStrip
      isPending={query.isPending}
      balances={rows?.map((row) => ({
        currency: row.ledger.currency,
        label: balanceLabel(row),
        isDebt: row.amount < 0,
        isSettled:
          row.ledger.available &&
          row.ledger.expense_count > 0 &&
          row.amount === 0 &&
          !row.hasOpenDebts,
      }))}
      onPress={() =>
        router.navigate({ pathname: "/split/groups/balances/[groupId]", params: { groupId } })
      }
    />
  );
}
