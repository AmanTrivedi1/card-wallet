import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export function SettlementRowsSkeleton() {
  return (
    <SkeletonGroup className="gap-space-xs">
      <Skeleton text="type-label" className="w-1/4" />
      <Card variant="list">
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-sm"
          >
            <Skeleton className="size-10 rounded-full" />
            <View className="flex-1">
              <Skeleton text="type-strong" className="w-1/2" />
              <Skeleton text="type-description" className="w-1/3" />
            </View>
            <Skeleton text="type-strong" className="w-20" />
          </View>
        ))}
      </Card>
    </SkeletonGroup>
  );
}
