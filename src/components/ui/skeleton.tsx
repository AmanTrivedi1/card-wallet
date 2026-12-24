import { cn } from "@/utils/cn";
import { Text, View } from "react-native";

export type SkeletonProps = {
  text?: `type-${string}`;
  className?: string;
};

export function Skeleton({ text, className }: SkeletonProps) {
  if (!text) return <View className={cn("rounded-md bg-track", className)} />;
  return (
    <View className={className}>
      <Text className={text}> </Text>
      <View className="absolute inset-x-0 inset-y-[18%] rounded-sm bg-track" />
    </View>
  );
}
