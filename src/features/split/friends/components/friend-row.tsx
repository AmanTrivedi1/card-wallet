import { router } from "expo-router";
import { FriendInitials } from "./friend-initials";
import { CompactRow } from "@/features/split/shared/compact-row";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { compactFriendBalance } from "@/features/split/balances/utils/compact-balance";
import { CompactBalanceText } from "@/features/split/balances/components/compact-balance-text";

export type FriendRowProps = {
  friend: { id: string; name: string };
  balances?: Breakdown[];
  hasDivider: boolean;
};

export function FriendRow({ friend, balances, hasDivider }: FriendRowProps) {
  const balance = balances && compactFriendBalance(balances);
  return (
    <CompactRow
      badge={<FriendInitials name={friend.name} />}
      title={friend.name}
      detail={balances && sharedGroupsLabel(balances)}
      hasDivider={hasDivider}
      onPress={() =>
        router.navigate({ pathname: "/split/friends/[friendId]", params: { friendId: friend.id } })
      }
    >
      {balance && <CompactBalanceText balance={balance} />}
    </CompactRow>
  );
}
