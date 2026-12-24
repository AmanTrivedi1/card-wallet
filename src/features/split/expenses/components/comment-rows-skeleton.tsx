import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function CommentRowsSkeleton() {
  return (
    <View className="gap-space-sm">
      <Skeleton text="type-label" className="w-1/5" />
      {[0, 1].map((index) => (
        <Card key={index} className="gap-space-sm">
          <View className="flex-row items-center gap-space-sm">
            <Skeleton className="size-10 rounded-full" />
            <View className="flex-1">
              <Skeleton text="type-row-title" className="w-1/3" />
              <Skeleton text="type-description" className="w-1/5" />
            </View>
          </View>
          <Skeleton text="type-body" className="w-3/4" />
        </Card>
      ))}
    </View>
  );
}
