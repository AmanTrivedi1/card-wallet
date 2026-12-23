import { router } from "expo-router";
import { BalanceStrip } from "./balance-strip";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { compactGroupBalance } from "@/features/split/balances/utils/compact-balance";

export type GroupBalanceLinkProps = { groupId: string };
export function GroupBalanceLink({ groupId }: GroupBalanceLinkProps) {
  const query = useBalances();
  const rows = query.data?.groups.get(groupId);
  return (
    <BalanceStrip
      isPending={query.isPending}
      balance={rows && compactGroupBalance(rows)}
      onPress={() =>
        router.navigate({ pathname: "/split/groups/balances/[groupId]", params: { groupId } })
      }
    />
  );
}
