import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { SharedSpendRow } from "./shared-spend-row";
import { FieldLabel } from "@/components/ui/field-label";
import { AnalyticsLoadState } from "./analytics-load-state";
import { formatPaise } from "@/features/statements/utils/money";
import type { MonthKey } from "@/features/analytics/analytics.types";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { summarizeSharedSpending } from "@/features/analytics/utils/shared-spending";
import { useCardPurchases } from "@/features/split/purchases/hooks/use-card-purchases";
import {
  ANALYTICS_MESSAGES,
  SPLIT_SPENDING_MESSAGES,
} from "@/features/analytics/analytics.messages";

export type SharedSpendingProps = { month: MonthKey };

export function SharedSpending({ month }: SharedSpendingProps) {
  const { purchases, isLoading, hasFailed, isRefetchError, retry } = useCardPurchases();
  if (isLoading || hasFailed) return <AnalyticsLoadState isLoading={isLoading} onRetry={retry} />;
  const { items, chargedPaise, sharePaise } = summarizeSharedSpending(purchases, month);
  return (
    <>
      {isRefetchError ? <CardRefreshNotice onRetry={retry} /> : null}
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
      <Button
        className="mt-4"
        title={SPLIT_SPENDING_MESSAGES.open}
        variant="link"
        onPress={() => router.navigate({ pathname: "/analytics/split", params: { month } })}
      />
    </>
  );
}
