import { Text, View } from "react-native";
import type { PropsWithChildren } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export type ListHeadingProps = PropsWithChildren<{ title?: string }>;

export function ListHeading({ title, children }: ListHeadingProps) {
  return (
    <View className="min-h-row-compact flex-row items-center border-b border-border">
      {title ? (
        <Text accessibilityRole="header" className="flex-1 type-section text-foreground">
          {title}
        </Text>
      ) : (
        <SkeletonGroup isSilent className="flex-1">
          <Skeleton text="type-section" className="w-3/5" />
        </SkeletonGroup>
      )}
      {children}
    </View>
  );
}
