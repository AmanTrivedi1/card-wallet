import { router } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { useBalances } from "@/features/split/balances/hooks/use-balances";
import { summarize } from "@/features/split/balances/utils/balances";
import { money } from "@/features/split/balances/utils/format-balance";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";

export type BalanceSummaryProps = { query: ReturnType<typeof useBalances>; friendId?: string };
export function BalanceSummary({ query, friendId }: BalanceSummaryProps) {
  const rows = friendId ? query.data?.friends.get(friendId) : undefined;
  const totals = friendId ? summarize(rows ?? []) : query.data?.totals;
  if (query.isPending)
    return <ActivityIndicator accessibilityLabel={messages.loading} className="mt-4 text-accent" />;
  if (!query.isError && !friendId && !totals?.length) return null;
  return (
    <View className="mt-4 gap-3">
      <ScreenCaptureGuard />
      {query.isError && (
        <>
          <Notice message={query.data ? messages.refresh : messages.unavailable} />
          <Button
            variant="link"
            title={messages.retry}
            loading={query.isFetching}
            onPress={() => void query.refetch()}
          />
        </>
      )}
      {friendId && query.data && !rows && <Notice message={messages.unavailable} />}
      {totals?.map((total) => {
        const { currency, receive, owe, available, hasExpenses } = total;
        const net = receive - owe;
        const direction = net > 0 ? messages.receive : messages.owe;
        const status = net ? direction : receive ? messages.even : messages.settled;
        return (
          <View key={currency} className="gap-2 rounded-xl border border-border bg-card p-4">
            <View className="flex-row flex-wrap items-center justify-between">
              <FieldLabel label={messages.net} hint={currency} />
              {hasExpenses && currency === "INR" && (
                <Button
                  variant="link"
                  title={SETTLEMENT_MESSAGES.settle}
                  onPress={() =>
                    router.navigate({
                      pathname: "/split/settlements/choose",
                      params: friendId ? { friendId } : {},
                    })
                  }
                />
              )}
            </View>
            {!available || !hasExpenses ? (
              <Text className="font-body text-muted-foreground">
                {available ? messages.empty : messages.unavailable}
              </Text>
            ) : (
              <>
                <Text className="font-display text-display-md text-foreground">
                  {money(Math.abs(net), currency)}
                </Text>
                <Text className="font-body text-sm text-muted-foreground">{status}</Text>
                {friendId && net === 0 && receive > 0 && (
                  <Text className="font-body text-sm text-muted-foreground">{messages.offset}</Text>
                )}
                {!friendId && (
                  <View className="mt-2 flex-row flex-wrap gap-5 border-t border-border pt-3">
                    <View>
                      <Text className="font-body text-sm text-muted-foreground">
                        {messages.receive}
                      </Text>
                      <Text className="font-body-semibold text-accent">
                        {money(receive, currency)}
                      </Text>
                    </View>
                    <View>
                      <Text className="font-body text-sm text-muted-foreground">
                        {messages.owe}
                      </Text>
                      <Text className="font-body-semibold text-destructive">
                        {money(owe, currency)}
                      </Text>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        );
      })}
    </View>
  );
}
