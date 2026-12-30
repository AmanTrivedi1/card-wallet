import { useState } from "react";
import { View } from "react-native";
import { Ban } from "lucide-react-native";
import { Notice } from "@/components/ui/notice";
import type { FriendView } from "./friend-loader";
import { BlockFriendSheet } from "./block-friend-sheet";
import { FriendExpenseRow } from "./friend-expense-row";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState } from "@/components/ui/empty-state";
import { ScreenArea } from "@/components/ui/screen-area";
import { FriendBalanceCard } from "./friend-balance-card";
import { ScreenHeader } from "@/components/ui/screen-header";
import { splitTitle } from "@/features/split/shared/split-title";
import { ListHeading } from "@/features/split/shared/list-heading";
import { HistoryList } from "@/features/split/shared/history-list";
import { formatMonth } from "@/features/split/shared/expense-month";
import { timelineIllustration } from "@/components/ui/illustrations";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { useSavedMessage } from "@/features/split/expenses/hooks/use-expenses";
import { useFriendHistory } from "@/features/split/balances/hooks/use-balances";
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { AddExpenseButton } from "@/features/split/expenses/components/add-expense-button";
import { DatedExpenseRowsSkeleton } from "@/features/split/expenses/components/dated-expense-rows-skeleton";

export type FriendLedgerProps = { friend: FriendView };
export function FriendLedger({ friend }: FriendLedgerProps) {
  const user = useSplitUser();
  const savedMessage = useSavedMessage();
  const query = useFriendHistory(friend.id);
  const [isBlocking, setIsBlocking] = useState(false);
  const expenses = query.data?.pages.flat() ?? [];
  const latest = expenses[0];
  if (!user) return null;

  const header = (
    <View className="gap-space-md">
      <ScreenHeader
        back="/split"
        {...splitTitle(friend.name)}
        action={
          !friend.isBlocked && (
            <IconButton
              icon={Ban}
              label={INVITE_MESSAGES.block}
              variant="square"
              onPress={() => setIsBlocking(true)}
            />
          )
        }
      />
      {savedMessage && <Notice variant="success" message={savedMessage} />}
      <FriendBalanceCard friendId={friend.id} />
      <ListHeading title={latest ? formatMonth(latest.occurred_on) : EXPENSE_MESSAGES.history} />
    </View>
  );

  return (
    <ScreenArea>
      <View className="flex-1">
        <HistoryList
          header={header}
          startAtTop={!!savedMessage}
          query={query}
          items={expenses}
          empty={
            <EmptyState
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
    </ScreenArea>
  );
}
