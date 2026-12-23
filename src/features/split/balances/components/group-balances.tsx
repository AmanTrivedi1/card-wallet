import { router } from "expo-router";
import { Text, View } from "react-native";
import { PaymentList } from "./payment-list";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { SimplifyDebts } from "./simplify-debts";
import { formatMoney } from "@/features/split/shared/money";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import type { Group } from "@/features/split/groups/groups.schemas";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { GroupCover } from "@/features/split/groups/components/group-cover";
import { useGroupBalances } from "@/features/split/balances/hooks/use-balances";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type GroupBalancesProps = { group: Group; review: boolean };
export function GroupBalances({ group, review }: GroupBalancesProps) {
  useSensitiveScreen();
  const balances = useGroupBalances(group.id);
  const { rows, sections, isError, retry } = balances;

  if (balances.isPending) return <StatusScreen loading message={messages.loading} />;
  if (!rows.length)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: GROUP_MESSAGES.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={retry} />
      </StatusScreen>
    );
  if (review && balances.isAvailable)
    return <SimplifyDebts rows={rows} close={() => router.back()} />;
  return (
    <Screen contentClassName="gap-space-lg">
      <ExpenseHeading title={messages.group} accent={messages.balances} />
      <GroupCover type={group.type} name={group.name} />
      {balances.hasExpenses && (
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
      {isError && (
        <>
          <Notice message={messages.refresh} />
          <Button variant="link" title={messages.retry} onPress={retry} />
        </>
      )}
      {sections.map(({ ledger, names, debts }) => {
        const { members, currency } = ledger;
        if (!ledger.available) return <Notice key={currency} message={messages.unavailable} />;
        return (
          <View key={currency} className="gap-space-lg">
            <View className="gap-space-md rounded-xl border border-border bg-card p-card">
              {members.map((member) => (
                <View key={member.id} className="flex-row flex-wrap justify-between gap-space-xs">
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
                    {formatMoney(member.net, currency)}
                  </Text>
                </View>
              ))}
            </View>
            {!ledger.expense_count ? (
              <Text className="font-body text-muted-foreground">{messages.empty}</Text>
            ) : (
              <PaymentList
                title={ledger.simplify_debts ? messages.simplified : messages.suggested}
                debts={debts}
                names={names}
                currency={currency}
              />
            )}
          </View>
        );
      })}
      {balances.canReview && (
        <Button
          title={messages.review}
          onPress={() =>
            router.navigate(
              {
                pathname: "/split/groups/balances/[groupId]",
                params: { groupId: group.id, review: "1" },
              },
              {
                dangerouslySingular: (_, params) => `${params.groupId}:${params.review ?? "0"}`,
              },
            )
          }
        />
      )}
    </Screen>
  );
}
