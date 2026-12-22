import { router } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { money } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import type { Scope } from "@/features/split/settlements/settlements.schemas";
import { outstandingPayments } from "@/features/split/settlements/utils/settlements";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export type SettlementListProps = { scope: Scope };
export function SettlementList({ scope }: SettlementListProps) {
  useSensitiveScreen();
  const query = useBalances();
  const payments = query.data ? outstandingPayments(query.data.friends, scope) : [];
  const totals = scope.groupId
    ? query.data?.groups.get(scope.groupId)
    : scope.friendId
      ? query.data?.friends.get(scope.friendId)
      : query.data?.totals;
  const unavailable =
    !totals || totals.some((row) => ("ledger" in row ? !row.ledger.available : !row.available));
  return (
    <Screen contentClassName="gap-5">
      <ExpenseHeading title={messages.title} accent={messages.up} />
      {query.isPending ? (
        <ActivityIndicator className="text-accent" />
      ) : query.isError || unavailable ? (
        <>
          <Notice message={balances.unavailable} />
          <Button title={balances.retry} variant="link" onPress={() => void query.refetch()} />
        </>
      ) : !payments.length ? (
        <Text className="font-body text-muted-foreground">{balances.noPayments}</Text>
      ) : null}
      {[
        { label: balances.owe, rows: payments.filter((p) => p.amount < 0) },
        { label: balances.receive, rows: payments.filter((p) => p.amount > 0) },
      ].map(
        ({ label, rows }) =>
          rows.length > 0 && (
            <View key={label} className="gap-2">
              <FieldLabel label={label} />
              <View className="rounded-xl border border-border bg-card px-4">
                {rows.map(({ ledgerId, friendId, name, groupName, currency, amount }) => (
                  <Pressable
                    key={ledgerId + friendId + currency}
                    accessibilityRole="button"
                    className="min-h-16 flex-row items-center gap-3 border-b border-border py-3 active:opacity-70"
                    onPress={() =>
                      router.navigate({
                        pathname: "/split/settlements/new",
                        params: { ledgerId, friendId, currency },
                      })
                    }
                  >
                    <View className="size-10 items-center justify-center rounded-full bg-accent/10">
                      <Text className="font-body-semibold text-accent">
                        {name.slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="font-body-semibold text-foreground">{name}</Text>
                      <Text className="font-body text-sm text-muted-foreground">
                        {groupName ?? balances.direct}
                      </Text>
                    </View>
                    <Text
                      className={
                        amount < 0
                          ? "font-body-semibold text-destructive"
                          : "font-body-semibold text-accent"
                      }
                    >
                      {money(Math.abs(amount), currency)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ),
      )}
      <Button
        variant="link"
        title={messages.history}
        onPress={() => router.navigate({ pathname: "/split/settlements/history", params: scope })}
      />
    </Screen>
  );
}
