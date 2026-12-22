import { router } from "expo-router";
import { Ban, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";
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
import { INVITE_MESSAGES } from "@/features/split/invitations/invitations.messages";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { useTheme } from "@/theme/use-theme";
import { BlockFriendSheet } from "./block-friend-sheet";
import { FriendHistory } from "./friend-history";

export type FriendLedgerProps = { friendId: string };
export function FriendLedger({ friendId }: FriendLedgerProps) {
  useSensitiveScreen();
  const { colors } = useTheme();
  const connections = useConnections();
  const balances = useBalances();
  const [expanded, setExpanded] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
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
  const isBlocked = connections.data?.blocked.some((person) => person.id === friendId);
  return (
    <Screen contentClassName="gap-3">
      <ExpenseHeading
        title={friend.name}
        accent=""
        action={
          !isBlocked && (
            <Pressable
              accessibilityLabel={INVITE_MESSAGES.block}
              accessibilityRole="button"
              className="size-12 items-center justify-center rounded-md border border-border bg-card active:opacity-70"
              onPress={() => setIsBlocking(true)}
            >
              <Ban color={colors.destructive} size={22} strokeWidth={2} />
            </Pressable>
          )
        }
      />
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
      {isBlocking && <BlockFriendSheet friend={friend} onClose={() => setIsBlocking(false)} />}
    </Screen>
  );
}
