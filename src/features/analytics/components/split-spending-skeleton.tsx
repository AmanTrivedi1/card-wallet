import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DonutSkeleton } from "./donut-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { TrendBarsSkeleton } from "./trend-bars-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { formatMonth } from "@/features/analytics/utils/months";
import { BreakdownRowsSkeleton } from "./breakdown-rows-skeleton";
import type { MonthKey } from "@/features/analytics/analytics.types";
import type { SplitSpendingTab } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingSkeletonProps = { view: SplitSpendingTab; month: MonthKey | null };

export function SplitSpendingSkeleton({ view, month }: SplitSpendingSkeletonProps) {
  const period = month ? formatMonth(month) : messages.allTime;
  return (
    <>
      <SkeletonGroup>
        {view === "trends" && (
          <Card variant="summary" className="mt-space-md">
            <FieldLabel label={messages.yourShare} hint={period} />
            <Skeleton text="type-amount" className="mt-space-xs w-3/5" />
            {month && <Skeleton text="type-description" className="mt-space-2xs w-3/4" />}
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
              <FieldLabel label={messages.total} hint={period} />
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
      <Button disabled className="mt-space-md" title={messages.viewExpenses} variant="link" />
    </>
  );
}
