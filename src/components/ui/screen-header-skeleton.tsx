import { View } from "react-native";
import { Skeleton } from "./skeleton";
import type { ReactNode } from "react";
import type { Href } from "expo-router";
import { BackButton } from "./back-button";
import { SkeletonGroup } from "./skeleton-group";

export type ScreenHeaderSkeletonProps = { back: Href; action?: ReactNode };

export function ScreenHeaderSkeleton({ back, action }: ScreenHeaderSkeletonProps) {
  return (
    <View className="flex-row items-center gap-space-sm">
      <BackButton fallback={back} />
      <SkeletonGroup isSilent className="flex-1">
        <Skeleton text="type-title" className="w-2/3" />
      </SkeletonGroup>
      {action}
    </View>
  );
}
