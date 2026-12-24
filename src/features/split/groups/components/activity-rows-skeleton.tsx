import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export type ActivityRowsSkeletonProps = { showGroup?: boolean; className?: string };

/** Matches ActivityRow, with its group name on the Activity tab and without it inside a group. */
export function ActivityRowsSkeleton({ showGroup = false, className }: ActivityRowsSkeletonProps) {
  return (
    <SkeletonGroup className="gap-space-sm">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index} variant="list" className={className}>
          <View className="min-h-row flex-row items-center gap-space-xs py-space-xs">
            <Skeleton className="size-9 rounded-full" />
            <View className="flex-1">
              <View className="flex-row justify-between gap-space-xs">
                <Skeleton text="type-row-title" className="w-1/2" />
                {showGroup ? <Skeleton text="type-strong" className="w-16" /> : null}
              </View>
              {showGroup ? (
                <View className="flex-row justify-between gap-space-xs">
                  <Skeleton text="type-description" className="w-1/3" />
                  <Skeleton text="type-small" className="w-24" />
                </View>
              ) : (
                <Skeleton text="type-small" className="w-1/3" />
              )}
            </View>
            {showGroup ? null : <Skeleton text="type-strong" className="w-16" />}
          </View>
        </Card>
      ))}
    </SkeletonGroup>
  );
}
