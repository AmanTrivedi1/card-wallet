import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export type PersonRowsSkeletonProps = { count?: number; hasValue?: boolean };

export function PersonRowsSkeleton({ count = 6, hasValue = true }: PersonRowsSkeletonProps) {
  return (
    <SkeletonGroup>
      {Array.from({ length: count }, (_, row) => (
        <View
          key={row}
          className="min-h-row flex-row items-center gap-space-xs border-t border-border py-space-xs"
        >
          <Skeleton className="size-9 rounded-full" />
          <View className="flex-1">
            <Skeleton text="type-row-title" className="w-1/2" />
            <Skeleton text="type-description" className="w-2/3" />
          </View>
          {hasValue ? <Skeleton className="h-4 w-10" /> : null}
        </View>
      ))}
    </SkeletonGroup>
  );
}
