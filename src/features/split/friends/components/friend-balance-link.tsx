import { router } from "expo-router";
import { BalanceStrip } from "@/features/split/balances/components/balance-strip";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { compactFriendBalance } from "@/features/split/balances/utils/compact-balance";

export type FriendBalanceLinkProps = { friendId: string };
export function FriendBalanceLink({ friendId }: FriendBalanceLinkProps) {
  const query = useBalances();
  const rows = query.data?.friends.get(friendId);
  return (
    <BalanceStrip
      isPending={query.isPending}
      balance={rows && compactFriendBalance(rows)}
      onPress={() =>
        router.navigate({ pathname: "/split/friends/balances/[friendId]", params: { friendId } })
      }
    />
  );
}
