import { router } from "expo-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Pressable, Text, View } from "react-native";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";
import { settledIllustration } from "@/components/ui/illustrations";
import { SettlementRowsSkeleton } from "./settlement-rows-skeleton";
import type { Scope } from "@/features/split/settlements/settlements.schemas";
import { useSettlementList } from "@/features/split/settlements/hooks/use-settlements";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type SettlementListProps = { scope: Scope };
export function SettlementList({ scope }: SettlementListProps) {
  useSensitiveScreen();
  const { toPay, toReceive, isEmpty, isPending, hasFailed, isRetrying, retry } =
    useSettlementList(scope);
  const isSettled = isEmpty && !isPending && !hasFailed;
  const historyLink = (
    <Button
      variant="link"
      title={messages.history}
      onPress={() => router.navigate({ pathname: "/split/settlements/history", params: scope })}
    />
  );
  return (
    <Screen contentClassName="gap-space-md">
      <ScreenHeader back="/split" title={messages.title} accent={messages.up} />
      {isPending ? (
        <SettlementRowsSkeleton />
      ) : hasFailed ? (
        <RetryNotice
          isFirstLoad={isEmpty}
          message={balances.unavailable}
          isRetrying={isRetrying}
          onRetry={retry}
        />
      ) : isSettled ? (
        <EmptyState
          className="flex-1"
          illustration={settledIllustration}
          title={messages.settledTitle}
          accent={messages.settledAccent}
          description={messages.settledHint}
        >
          {historyLink}
        </EmptyState>
      ) : null}
      {[
        { label: balances.owe, rows: toPay },
        { label: balances.receive, rows: toReceive },
      ].map(
        ({ label, rows }) =>
          rows.length > 0 && (
            <View key={label} className="gap-space-xs">
              <FieldLabel label={label} />
              <Card variant="list">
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
                      <Text className="type-strong text-accent">
                        {name.slice(0, 1).toUpperCase()}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="type-strong text-foreground">{name}</Text>
                      <Text className="type-description text-muted-foreground">
                        {groupName ?? balances.direct}
                      </Text>
                    </View>
                    <Text
                      className={
                        amount < 0 ? "type-strong text-destructive" : "type-strong text-accent"
                      }
                    >
                      {formatMoney(Math.abs(amount), currency)}
                    </Text>
                  </Pressable>
                ))}
              </Card>
            </View>
          ),
      )}
      {!isSettled && historyLink}
    </Screen>
  );
}
