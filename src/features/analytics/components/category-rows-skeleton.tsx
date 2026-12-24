import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Matches a card of CategorySpendRow. */
export function CategoryRowsSkeleton() {
  return (
    <Card className="gap-space-lg">
      {[0, 1, 2].map((index) => (
        <View key={index} className="flex-row items-center gap-space-md">
          <Skeleton className="size-11 rounded-lg" />
          <View className="flex-1 gap-space-xs">
            <View className="flex-row justify-between gap-space-sm">
              <Skeleton text="type-item" className="w-1/3" />
              <Skeleton text="type-item" className="w-1/4" />
            </View>
            <Skeleton className="h-2 rounded-full" />
          </View>
        </View>
      ))}
    </Card>
  );
}
