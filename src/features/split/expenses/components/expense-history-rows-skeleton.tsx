import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ExpenseHistoryRowsSkeleton() {
  return (
    <View className="gap-space-sm">
      <Skeleton text="type-label" className="w-1/5" />
      <Card variant="list">
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            className={cn(
              "flex-row gap-space-sm py-space-sm",
              index > 0 && "border-t border-border",
            )}
          >
            <Skeleton className="size-9 rounded-full" />
            <View className="flex-1">
              <Skeleton text="type-row-title" className="w-1/2" />
              <Skeleton text="type-description" className="w-1/4" />
            </View>
          </View>
        ))}
      </Card>
    </View>
  );
}
