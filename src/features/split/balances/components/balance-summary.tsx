import { cn } from "@/utils/cn";
import { View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { BalanceSkeleton } from "./balance-skeleton";
import { CurrencyBalance } from "./currency-balance";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useBalanceSummary } from "@/features/split/balances/hooks/use-balances";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type BalanceSummaryProps = { friendId?: string; className?: string };
export function BalanceSummary({ friendId, className }: BalanceSummaryProps) {
  const { main, others, canSettle, isError, ...summary } = useBalanceSummary(friendId);
  if (summary.isPending) return <BalanceSkeleton className={className} isFriend={!!friendId} />;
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
    <View className={cn("gap-space-sm", className)}>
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
