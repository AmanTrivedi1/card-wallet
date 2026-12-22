import { router } from "expo-router";
import { BalanceStrip } from "@/features/split/balances/components/balance-strip";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { summarize } from "@/features/split/balances/utils/balances";
import { formatTotal } from "@/features/split/balances/utils/format-balance";

export type FriendBalanceLinkProps = { friendId: string };
export function FriendBalanceLink({ friendId }: FriendBalanceLinkProps) {
  const query = useBalances();
  const rows = query.data?.friends.get(friendId);
  return (
    <BalanceStrip
      isPending={query.isPending}
      balances={
        rows &&
        summarize(rows).map((total) => ({
          currency: total.currency,
          label: formatTotal(total),
          isDebt: total.owe > total.receive,
          isSettled: total.available && total.hasExpenses && !total.owe && !total.receive,
        }))
      }
      onPress={() =>
        router.navigate({ pathname: "/split/friends/balances/[friendId]", params: { friendId } })
      }
    />
  );
}
