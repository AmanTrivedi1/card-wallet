import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { Ban } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import type { FriendView } from "./friend-loader";
import { Pressable, Text, View } from "react-native";
import { BlockFriendSheet } from "./block-friend-sheet";
import { FriendExpenseRow } from "./friend-expense-row";
import { EmptyState } from "@/components/ui/empty-state";
import { FriendBalanceLink } from "./friend-balance-link";
import { SafeAreaView } from "react-native-safe-area-context";
import { HistoryList } from "@/features/split/shared/history-list";
import { LedgerCover } from "@/features/split/shared/ledger-cover";
import { formatMonth } from "@/features/split/shared/expense-month";
import { timelineIllustration } from "@/components/ui/illustrations";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { friendArt } from "@/features/split/friends/assets/friend-art";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { useBalances, useFriendHistory } from "@/features/split/balances/hooks/use-balances";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

export type FriendLedgerProps = { friend: FriendView };
export function FriendLedger({ friend }: FriendLedgerProps) {
  const { colors } = useTheme();
  const user = useSplitUser();
  const rows = useBalances().data?.friends.get(friend.id);
  const query = useFriendHistory(friend.id);
  const [isBlocking, setIsBlocking] = useState(false);
  const expenses = query.data?.pages.flat() ?? [];
  const latest = expenses[0];
  if (!user) return null;

  const header = (
    <>
      <LedgerCover
        title={friend.name}
        art={friendArt}
        titleClassName="max-w-1/2"
        action={
          !friend.isBlocked && (
            <Pressable
              accessibilityLabel={INVITE_MESSAGES.block}
              accessibilityRole="button"
              className="size-touch items-center justify-center active:opacity-70"
              onPress={() => setIsBlocking(true)}
            >
              <Ban color={colors.onArtwork} size={ICON_SIZE.xxl} />
            </Pressable>
          )
        }
      >
        <Text
          numberOfLines={1}
          className="min-h-10 max-w-1/2 py-space-xs type-strong text-on-artwork"
        >
          {rows ? sharedGroupsLabel(rows) : INVITE_MESSAGES.friends}
        </Text>
      </LedgerCover>
      <FriendBalanceLink friendId={friend.id} />
      <Text
        accessibilityRole="header"
        className="mx-space-md border-b border-border py-space-sm type-section text-foreground"
      >
        {latest ? formatMonth(latest.occurred_on) : EXPENSE_MESSAGES.history}
      </Text>
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1">
        <HistoryList
          header={header}
          query={query}
          items={expenses}
          empty={
            <EmptyState
              className="px-screen"
              illustration={timelineIllustration}
              title={GROUP_MESSAGES.emptyTitle}
              accent={GROUP_MESSAGES.emptyAccent}
              description={GROUP_MESSAGES.emptyHint}
            />
          }
          skeleton={<DatedExpenseRowsSkeleton hasContext />}
          errorMessage={messages.historyError}
          renderItem={(expense) => <FriendExpenseRow expense={expense} userId={user.id} />}
        />
        <AddExpenseButton params={{ friendLedgerId: friend.ledgerId }} />
      </View>
      {isBlocking && <BlockFriendSheet friend={friend} onClose={() => setIsBlocking(false)} />}
    </SafeAreaView>
  );
}
