import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { StatusScreen } from "@/components/ui/status-screen";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useConnections } from "@/features/split/invitations/hooks/use-invitations";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { FriendHistory } from "./friend-history";

export type FriendLedgerProps = { friendId: string };
export function FriendLedger({ friendId }: FriendLedgerProps) {
  useSensitiveScreen();
  const connections = useConnections();
  const balances = useBalances();
  const [expanded, setExpanded] = useState(false);
  const friend = connections.data?.friends.find((person) => person.id === friendId);
  if (connections.isPending) return <StatusScreen loading message={messages.loading} />;
  if (!friend)
    return (
      <StatusScreen
        message={messages.friendUnavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        {connections.isError && (
          <Button title={messages.retry} onPress={() => void connections.refetch()} />
        )}
      </StatusScreen>
    );
  const rows = balances.data?.friends.get(friendId);
  return (
    <Screen contentClassName="gap-3">
      <ExpenseHeading title={friend.name} accent="" />
      <BalanceSummary query={balances} friendId={friendId} />
      {rows && (
        <Button
          variant="link"
          title={expanded ? messages.hide : messages.details}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(!expanded)}
        />
      )}
      {expanded && rows && (
        <View className="rounded-xl border border-border bg-card px-4">
          {rows.map((row) => (
            <ExpenseRow
              key={row.ledger.id + row.ledger.currency}
              title={row.ledger.kind === "direct" ? messages.direct : row.ledger.name}
              detail={balanceLabel(row)}
              onPress={
                row.ledger.kind === "group"
                  ? () =>
                      router.navigate({
                        pathname: "/split/groups/[groupId]",
                        params: { groupId: row.ledger.id },
                      })
                  : undefined
              }
            />
          ))}
        </View>
      )}
      <Button
        icon={Plus}
        title={EXPENSE_MESSAGES.add}
        onPress={() =>
          router.navigate({
            pathname: "/split/expenses/new",
            params: { friendLedgerId: friend.ledger_id },
          })
        }
      />
      <FriendHistory friendId={friendId} />
    </Screen>
  );
}
