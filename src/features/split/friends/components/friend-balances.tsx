import { router } from "expo-router";
import { View } from "react-native";
import { Screen } from "@/components/ui/screen";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import type { FriendView } from "./friend-loader";

export type FriendBalancesProps = { friend: FriendView };
export function FriendBalances({ friend }: FriendBalancesProps) {
  const query = useBalances();
  const rows = query.data?.friends.get(friend.id);
  return (
    <Screen contentClassName="gap-3">
      <ExpenseHeading title={friend.name + " "} accent={messages.balances} />
      <BalanceSummary query={query} friendId={friend.id} />
      {!!rows?.length && (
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
    </Screen>
  );
}
