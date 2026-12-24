import { router } from "expo-router";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SharedSpendRow } from "./shared-spend-row";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { AnalyticsLoadState } from "./analytics-load-state";
import { formatPaise } from "@/features/statements/utils/money";
import { peopleIllustration } from "@/components/ui/illustrations";
import { SharedSpendingSkeleton } from "./shared-spending-skeleton";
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
  const { purchases, isLoading, hasFailed, isRefetchError, isRetrying, retry } = useCardPurchases();
  if (isLoading || hasFailed)
    return (
      <AnalyticsLoadState
        isLoading={isLoading}
        skeleton={<SharedSpendingSkeleton />}
        onRetry={retry}
      />
    );
  const { items, chargedPaise, sharePaise } = summarizeSharedSpending(purchases, month);
  return (
    <>
      {isRefetchError ? <CardRefreshNotice isRetrying={isRetrying} onRetry={retry} /> : null}
      <Card variant="summary" className="mt-space-xl">
        <FieldLabel label={ANALYTICS_MESSAGES.yourShare} />
        <Text className="mt-space-xs type-amount text-foreground">{formatPaise(sharePaise)}</Text>
        <Text className="mt-space-2xs type-caption text-muted-foreground">
          {ANALYTICS_MESSAGES.shareHint(formatPaise(chargedPaise))}
        </Text>
      </Card>
      {items.length > 0 ? (
        <>
          <FieldLabel
            className="mt-space-3xl mb-space-sm"
            label={ANALYTICS_MESSAGES.sharedPurchases}
          />
          <View className="gap-space-sm">
            {items.map((item) => (
              <SharedSpendRow key={item.source} item={item} />
            ))}
          </View>
        </>
      ) : (
        <EmptyState
          className="mt-space-xl"
          illustration={peopleIllustration}
          title={ANALYTICS_MESSAGES.noSharedTitle}
          accent={ANALYTICS_MESSAGES.noSharedAccent}
          description={ANALYTICS_MESSAGES.noShared}
        />
      )}
      <Button
        className="mt-space-md"
        title={SPLIT_SPENDING_MESSAGES.open}
        variant="link"
        onPress={() => router.navigate({ pathname: "/analytics/split", params: { month } })}
      />
    </>
  );
}
