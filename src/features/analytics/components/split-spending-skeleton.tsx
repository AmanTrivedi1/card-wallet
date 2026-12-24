import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { DonutSkeleton } from "./donut-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { TrendBarsSkeleton } from "./trend-bars-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { BreakdownRowsSkeleton } from "./breakdown-rows-skeleton";
import type { SplitSpendingTab } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingSkeletonProps = { view: SplitSpendingTab; hasMonth: boolean };

/** Matches the filters and SplitTrend, SplitCategories or SplitTotals. */
export function SplitSpendingSkeleton({ view, hasMonth }: SplitSpendingSkeletonProps) {
  return (
    <SkeletonGroup>
      <View className="mt-space-md flex-row gap-space-sm">
        {[messages.group, messages.month].map((label) => (
          <View key={label} className="flex-1 gap-space-xs">
            <FieldLabel label={label} />
            <Skeleton className="h-input" />
          </View>
        ))}
      </View>
      {view === "trends" && (
        <Card variant="summary" className="mt-space-md">
          <FieldLabel label={messages.yourShare} />
          <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
          {hasMonth && <Skeleton text="type-description" className="mt-space-2xs w-3/4" />}
          <TrendBarsSkeleton />
        </Card>
      )}
      {view === "categories" && (
        <>
          <View className="mt-space-xl">
            <DonutSkeleton />
          </View>
          <BreakdownRowsSkeleton />
        </>
      )}
      {view === "totals" && (
        <>
          <Card variant="summary" className="mt-space-md">
            <FieldLabel label={messages.total} />
            <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
          </Card>
          <Card variant="list" className="mt-space-sm">
            {["w-1/4", "w-1/3", "w-2/5"].map((width, index) => (
              <View
                key={width}
                className={cn(
                  "min-h-row-compact flex-row items-center justify-between gap-space-sm py-space-sm",
                  index > 0 && "border-t border-border",
                )}
              >
                <Skeleton text="type-value" className={width} />
                <Skeleton text="type-row-title" className="w-20" />
              </View>
            ))}
          </Card>
          <Text className="mt-space-sm type-caption text-muted-foreground">{messages.note}</Text>
        </>
      )}
    </SkeletonGroup>
  );
}
