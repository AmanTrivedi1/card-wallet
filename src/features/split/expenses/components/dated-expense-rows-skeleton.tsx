import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export type DatedExpenseRowsSkeletonProps = { hasContext?: boolean };

/** Matches DatedExpenseRow. Search and friend rows have a third line with the group. */
export function DatedExpenseRowsSkeleton({ hasContext = false }: DatedExpenseRowsSkeletonProps) {
  return (
    <SkeletonGroup>
      {[0, 1, 2, 3, 4].map((index) => (
        <View
          key={index}
          className="mx-space-md min-h-row flex-row items-center gap-space-xs border-b border-border py-space-xs"
        >
          <View className="w-8 items-center">
            <Skeleton text="type-row-title" className="w-5" />
            <Skeleton text="type-small" className="w-7" />
          </View>
          <Skeleton className="size-10 rounded-full" />
          <View className="flex-1">
            <Skeleton text="type-row-title" className="w-2/3" />
            <Skeleton text="type-small" className="w-1/2" />
            {hasContext ? <Skeleton text="type-small" className="w-1/3" /> : null}
          </View>
          <View className="items-end">
            <Skeleton text="type-small" className="w-12" />
            <Skeleton text="type-row-title" className="w-16" />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}
