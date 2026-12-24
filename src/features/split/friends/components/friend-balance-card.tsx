import { router } from "expo-router";
import { Text, View } from "react-native";
import { friendArt } from "@/features/split/friends/assets/friend-art";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { BalanceCard } from "@/features/split/balances/components/balance-card";
import { sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { compactFriendBalance } from "@/features/split/balances/utils/compact-balance";

export type FriendBalanceCardProps = { friendId: string };

export function FriendBalanceCard({ friendId }: FriendBalanceCardProps) {
  const { data, isPending } = useBalances();
  const rows = data?.friends.get(friendId);
  const params = { friendId };
  return (
    <BalanceCard
      art={friendArt}
      isPending={isPending}
      balance={rows && compactFriendBalance(rows)}
      onSettle={() => router.navigate({ pathname: "/split/settlements/choose", params })}
      onView={() => router.navigate({ pathname: "/split/friends/balances/[friendId]", params })}
      detail={
        <View className="min-h-10 justify-center">
          <Text numberOfLines={1} className="type-description text-muted-foreground">
            {rows ? sharedGroupsLabel(rows) : INVITE_MESSAGES.friends}
          </Text>
        </View>
      }
    />
  );
}
