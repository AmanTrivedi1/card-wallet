import { router } from "expo-router";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import type { FriendView } from "./friend-loader";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { balanceLabel } from "@/features/split/balances/utils/format-balance";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { BalanceSummary } from "@/features/split/balances/components/balance-summary";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { ExpenseRowsSkeleton } from "@/features/split/expenses/components/expense-rows-skeleton";

export type FriendBalancesProps = { friend: FriendView };
export function FriendBalances({ friend }: FriendBalancesProps) {
  const query = useBalances();
  const rows = query.data?.friends.get(friend.id);
  return (
    <Screen contentClassName="gap-space-md">
      <ScreenHeader isOneLine back="/split" title={friend.name + " "} accent={messages.balances} />
      <BalanceSummary friendId={friend.id} />
      {query.isPending && (
        <SkeletonGroup isSilent>
          <Card variant="list">
            <ExpenseRowsSkeleton hasArrow count={2} />
          </Card>
        </SkeletonGroup>
      )}
      {!!rows?.length && (
        <Card variant="list">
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
        </Card>
      )}
    </Screen>
  );
}
