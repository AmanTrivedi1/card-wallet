import { View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { CurrencyBalance } from "./currency-balance";
import { RetryNotice } from "@/components/ui/retry-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useBalanceSummary } from "@/features/split/balances/hooks/use-balances";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type BalanceSummaryProps = { friendId?: string };
export function BalanceSummary({ friendId }: BalanceSummaryProps) {
  const { main, others, canSettle, isError, ...summary } = useBalanceSummary(friendId);
  if (summary.isPending) return <LoadingState className="mt-space-md" message={messages.loading} />;
  if (!isError && !friendId && !main) return null;
  const settle = canSettle && (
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
    <View className="mt-space-md gap-space-sm">
      <ScreenCaptureGuard />
      {isError && (
        <RetryNotice
          message={summary.hasData ? messages.refresh : messages.unavailable}
          isRetrying={summary.isFetching}
          onRetry={summary.retry}
        />
      )}
      {summary.isMissing && <Notice message={messages.unavailable} />}
      {main && (
        <CurrencyBalance total={main} others={others} isFriend={!!friendId} action={settle} />
      )}
    </View>
  );
}
