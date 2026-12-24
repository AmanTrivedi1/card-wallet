import { View } from "react-native";
import type { ReactElement } from "react";
import { DonutSkeleton } from "./donut-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { BreakdownRowsSkeleton } from "./breakdown-rows-skeleton";
import type { BreakdownView } from "@/features/analytics/hooks/use-spending-breakdown";

export type BreakdownSkeletonProps = { view: BreakdownView; tabs: ReactElement };

export function BreakdownSkeleton({ view, tabs }: BreakdownSkeletonProps) {
  return (
    <>
      <SkeletonGroup isSilent>
        <Skeleton text="type-description" className="mt-space-xs w-1/3" />
        <Skeleton className="mt-space-lg h-11 rounded-xl" />
      </SkeletonGroup>
      {tabs}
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
    </>
  );
}
