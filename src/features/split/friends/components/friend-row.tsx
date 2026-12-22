import { router } from "expo-router";
import { Text } from "react-native";
import { summarize, type Breakdown } from "@/features/split/balances/utils/balances";
import { formatTotal, sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { CompactRow } from "@/features/split/shared/compact-row";
import { cn } from "@/utils/cn";
import { FriendInitials } from "./friend-initials";

export type FriendRowProps = {
  friend: { id: string; name: string };
  balances?: Breakdown[];
  hasDivider: boolean;
};

export function FriendRow({ friend, balances, hasDivider }: FriendRowProps) {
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
      {summarize(balances ?? []).map((total) => {
        const { currency, available, hasExpenses, receive, owe } = total;
        const isSettled = hasExpenses && !receive && !owe;
        return (
          <Text
            key={currency}
            className={cn(
              "text-right font-body text-sm text-muted-foreground",
              available && (isSettled || receive > owe) && "font-body-semibold text-success",
              available && owe > receive && "font-body-semibold text-destructive",
            )}
          >
            {formatTotal(total)}
          </Text>
        );
      })}
    </CompactRow>
  );
}
