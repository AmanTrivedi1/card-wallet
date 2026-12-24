import { View } from "react-native";
import { DonutSkeleton } from "./donut-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { BreakdownRowsSkeleton } from "./breakdown-rows-skeleton";
import type { BreakdownView } from "@/features/analytics/hooks/use-spending-breakdown";

export type BreakdownSkeletonProps = { view: BreakdownView };

/** Matches SpendingBreakdownView below its tabs. */
export function BreakdownSkeleton({ view }: BreakdownSkeletonProps) {
  return (
    <SkeletonGroup>
      {view === "categories" ? (
        <View className="mt-space-xl">
          <DonutSkeleton />
        </View>
      ) : (
        <Skeleton text="type-amount-sm" className="mt-space-xl w-1/2" />
      )}
      <BreakdownRowsSkeleton hasDetail={view === "merchants"} />
    </SkeletonGroup>
  );
}
