import { cn } from "@/utils/cn";
import { Text, View } from "react-native";

export type SkeletonProps = {
  text?: `type-${string}`;
  className?: string;
};

export function Skeleton({ text, className }: SkeletonProps) {
  const shape = (
    <View
      className={cn(
        "overflow-hidden bg-track",
        text ? "absolute inset-x-0 inset-y-[18%] rounded-sm" : ["rounded-md", className],
      )}
    >
      <View className="absolute inset-0 animate-shimmer bg-shimmer motion-reduce:hidden" />
    </View>
  );
  if (!text) return shape;
  return (
    <View className={className}>
      <Text className={text}> </Text>
      {shape}
    </View>
  );
}
