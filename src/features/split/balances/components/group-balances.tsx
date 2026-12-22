import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { StatusScreen } from "@/components/ui/status-screen";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { money } from "@/features/split/balances/utils/format-balance";
import { simplifyDebts } from "@/features/split/balances/utils/simplify-debts";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { GroupCover } from "@/features/split/groups/components/group-cover";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { PaymentList } from "./payment-list";
import { SimplifyDebts } from "./simplify-debts";

export type GroupBalancesProps = { group: Group; review: boolean };
export function GroupBalances({ group, review }: GroupBalancesProps) {
  useSensitiveScreen();
  const user = useSplitUser();
  const query = useBalances();
  const rows = query.data?.groups.get(group.id);

  if (query.isPending) return <StatusScreen loading message={messages.loading} />;
  if (!rows)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={() => void query.refetch()} />
      </StatusScreen>
    );
  if (review && rows.every((row) => row.ledger.available))
    return <SimplifyDebts rows={rows} group={group} close={() => router.back()} />;
  return (
    <Screen contentClassName="gap-5">
      <ExpenseHeading title={messages.group} accent={messages.balances} />
      <GroupCover type={group.type} name={group.name} />
      {rows.some(({ ledger }) => ledger.expense_count > 0) && (
        <Button
          title={SETTLEMENT_MESSAGES.settle}
          onPress={() =>
            router.navigate({
              pathname: "/split/settlements/choose",
              params: { groupId: group.id },
            })
          }
        />
      )}
      {query.isError && (
        <>
          <Notice message={messages.refresh} />
          <Button variant="link" title={messages.retry} onPress={() => void query.refetch()} />
        </>
      )}
      {rows.map(({ ledger }) => {
        const { members, currency, debts, simplify_debts: enabled } = ledger;
        if (!ledger.available) return <Notice key={currency} message={messages.unavailable} />;
        const names = new Map(
          members.map((member) => [
            member.id,
            member.id === user?.id ? GROUP_MESSAGES.you : member.name,
          ]),
        );
        return (
          <View key={currency} className="gap-5">
            <View className="gap-4 rounded-xl border border-border bg-card p-4">
              {members.map((member) => (
                <View key={member.id} className="flex-row flex-wrap justify-between gap-2">
                  <Text className="shrink font-body-semibold text-foreground">
                    {names.get(member.id)}
                  </Text>
                  <Text
                    className={
                      member.net < 0
                        ? "font-body-semibold text-destructive"
                        : "font-body-semibold text-accent"
                    }
                  >
                    {member.net > 0 ? "+" : ""}
                    {money(member.net, currency)}
                  </Text>
                </View>
              ))}
            </View>
            {!ledger.expense_count ? (
              <Text className="font-body text-muted-foreground">{messages.empty}</Text>
            ) : (
              <PaymentList
                title={enabled ? messages.simplified : messages.suggested}
                debts={enabled ? simplifyDebts(debts) : debts}
                names={names}
                currency={currency}
              />
            )}
          </View>
        );
      })}
      {rows.every((row) => row.ledger.available) &&
        rows.some((row) => row.ledger.debts.length || row.ledger.simplify_debts) && (
          <Button
            title={messages.review}
            onPress={() =>
              router.navigate(
                {
                  pathname: "/split/groups/balances/[groupId]",
                  params: { groupId: group.id, review: "1" },
                },
                {
                  // Keep the balances screen underneath a single review for this group.
                  dangerouslySingular: (_, params) => `${params.groupId}:${params.review ?? "0"}`,
                },
              )
            }
          />
        )}
    </Screen>
  );
}
