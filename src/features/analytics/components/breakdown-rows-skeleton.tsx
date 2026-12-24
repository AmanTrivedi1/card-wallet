import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export type BreakdownRowsSkeletonProps = { hasDetail?: boolean };

/** Matches a card of BreakdownRow: a coloured dot for categories, a second line for merchants. */
export function BreakdownRowsSkeleton({ hasDetail = false }: BreakdownRowsSkeletonProps) {
  return (
    <Card variant="flush" className="mt-space-xl">
      {[0, 1, 2, 3].map((index) => (
        <View
          key={index}
          className={cn(
            "min-h-row flex-row items-center gap-space-sm px-space-md py-space-sm",
            index > 0 && "border-t border-border",
          )}
        >
          {hasDetail ? null : <Skeleton className="size-3 rounded-full" />}
          <View className="flex-1">
            <Skeleton text="type-row-title" className="w-2/3" />
            {hasDetail ? <Skeleton text="type-caption" className="w-1/3" /> : null}
          </View>
          <Skeleton text="type-description" className="w-8" />
          <Skeleton text="type-row-title" className="w-24" />
        </View>
      ))}
    </Card>
  );
}
