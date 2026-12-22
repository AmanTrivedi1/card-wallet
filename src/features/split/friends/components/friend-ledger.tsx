import { Ban } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { useBalances, useFriendHistory } from "@/features/split/balances/hooks/use-balances";
import { sharedGroupsLabel } from "@/features/split/balances/utils/format-balance";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { friendArt } from "@/features/split/friends/assets/friend-art";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { formatMonth } from "@/features/split/shared/expense-month";
import { ExpenseMonthList } from "@/features/split/shared/expense-month-list";
import { LedgerCover } from "@/features/split/shared/ledger-cover";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { BlockFriendSheet } from "./block-friend-sheet";
import { FriendBalanceLink } from "./friend-balance-link";
import { FriendExpenseRow } from "./friend-expense-row";
import type { FriendView } from "./friend-loader";

export type FriendLedgerProps = { friend: FriendView };
export function FriendLedger({ friend }: FriendLedgerProps) {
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
              className="size-12 items-center justify-center active:opacity-70"
              onPress={() => setIsBlocking(true)}
            >
              <Ban color="white" size={23} />
            </Pressable>
          )
        }
      >
        <Text
          numberOfLines={1}
          className="min-h-10 max-w-1/2 py-2 font-body-semibold text-sm text-white"
        >
          {rows ? sharedGroupsLabel(rows) : INVITE_MESSAGES.friends}
        </Text>
      </LedgerCover>
      <FriendBalanceLink friendId={friend.id} />
      <Text
        accessibilityRole="header"
        className="mx-4 border-b border-border py-3 font-display text-xl text-foreground"
      >
        {latest ? formatMonth(latest.occurred_on) : EXPENSE_MESSAGES.history}
      </Text>
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <View className="flex-1">
        <ExpenseMonthList
          header={header}
          query={query}
          expenses={expenses}
          emptyMessage={messages.empty}
          errorMessage={messages.historyError}
          renderExpense={(expense) => <FriendExpenseRow expense={expense} userId={user.id} />}
        />
        <AddExpenseButton params={{ friendLedgerId: friend.ledgerId }} />
      </View>
      {isBlocking && <BlockFriendSheet friend={friend} onClose={() => setIsBlocking(false)} />}
    </SafeAreaView>
  );
}
