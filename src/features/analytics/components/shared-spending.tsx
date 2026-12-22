import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { summarizeSharedSpending } from "@/features/analytics/utils/shared-spending";
import { useCardPurchases } from "@/features/split/purchases/hooks/use-card-purchases";
import { formatPaise } from "@/features/statements/utils/money";
import { AnalyticsLoadState } from "./analytics-load-state";
import { SharedSpendRow } from "./shared-spend-row";

export type SharedSpendingProps = { month: MonthKey };

export function SharedSpending({ month }: SharedSpendingProps) {
  const { purchases, isLoading, hasFailed, retry } = useCardPurchases();
  if (isLoading || hasFailed) return <AnalyticsLoadState isLoading={isLoading} onRetry={retry} />;
  const { items, chargedPaise, sharePaise } = summarizeSharedSpending(purchases, month);
  return (
    <>
      <View className="mt-6 rounded-2xl border border-border bg-card p-5">
        <FieldLabel label={ANALYTICS_MESSAGES.yourShare} />
        <Text className="mt-2 font-display text-display-md tracking-display text-foreground">
          {formatPaise(sharePaise)}
        </Text>
        <Text className="mt-1 font-body text-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.shareHint(formatPaise(chargedPaise))}
        </Text>
      </View>
      <FieldLabel className="mt-8 mb-3" label={ANALYTICS_MESSAGES.sharedPurchases} />
      {items.length > 0 ? (
        <View className="gap-3">
          {items.map((item) => (
            <SharedSpendRow key={item.source} item={item} />
          ))}
        </View>
      ) : (
        <Text className="font-body text-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.noShared}
        </Text>
      )}
    </>
  );
}
