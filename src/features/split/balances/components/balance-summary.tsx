import { router } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { useBalances } from "@/features/split/balances/hooks/use-balances";
import { openTotals, summarize } from "@/features/split/balances/utils/balances";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { CurrencyBalance } from "./currency-balance";

export type BalanceSummaryProps = { query: ReturnType<typeof useBalances>; friendId?: string };
export function BalanceSummary({ query, friendId }: BalanceSummaryProps) {
  const rows = friendId ? query.data?.friends.get(friendId) : undefined;
  const totals = friendId ? summarize(rows ?? []) : (query.data?.totals ?? []);
  const [main, ...others] = openTotals(totals);
  if (query.isPending)
    return <ActivityIndicator accessibilityLabel={messages.loading} className="mt-4 text-accent" />;
  if (!query.isError && !friendId && !totals.length) return null;
  const settle = totals.some((total) => total.hasExpenses) && (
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
  );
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
      {main && (
        <CurrencyBalance total={main} others={others} isFriend={!!friendId} action={settle} />
      )}
    </View>
  );
}
