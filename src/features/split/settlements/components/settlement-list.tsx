import { router } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { Scope } from "@/features/split/settlements/settlements.schemas";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { useSettlementList } from "@/features/split/settlements/hooks/use-settlements";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type SettlementListProps = { scope: Scope };
export function SettlementList({ scope }: SettlementListProps) {
  useSensitiveScreen();
  const { toPay, toReceive, isEmpty, isPending, hasFailed, retry } = useSettlementList(scope);
  return (
    <Screen contentClassName="gap-space-lg">
      <ExpenseHeading title={messages.title} accent={messages.up} />
      {isPending ? (
        <ActivityIndicator className="text-accent" />
      ) : hasFailed ? (
        <>
          <Notice message={balances.unavailable} />
          <Button title={balances.retry} variant="link" onPress={retry} />
        </>
      ) : isEmpty ? (
        <Text className="font-body text-muted-foreground">{balances.noPayments}</Text>
      ) : null}
      {[
        { label: balances.owe, rows: toPay },
        { label: balances.receive, rows: toReceive },
      ].map(
        ({ label, rows }) =>
          rows.length > 0 && (
            <View key={label} className="gap-space-xs">
              <FieldLabel label={label} />
              <View className="rounded-xl border border-border bg-card px-card">
                {rows.map(({ ledgerId, friendId, name, groupName, currency, amount }) => (
                  <Pressable
                    key={ledgerId + friendId + currency}
                    accessibilityRole="button"
                    className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-sm active:opacity-70"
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
                      {formatMoney(Math.abs(amount), currency)}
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
