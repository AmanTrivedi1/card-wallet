import { cn } from "@/utils/cn";
import { View } from "react-native";
import type { PropsWithChildren } from "react";
import { CARD_COLOR_CLASSES } from "./card-face";
import { CardSurface } from "@/theme/card-surface";
import { Skeleton } from "@/components/ui/skeleton";

export type CardFaceSkeletonProps = PropsWithChildren<{ className?: string }>;

/** Matches CardFace. */
export function CardFaceSkeleton({ className, children }: CardFaceSkeletonProps) {
  return (
    <CardSurface>
      <View
        className={cn(
          "overflow-hidden rounded-xl border shadow-card",
          CARD_COLOR_CLASSES.graphite,
          className,
        )}
      >
        <View className="h-card-face justify-between p-space-lg">
          <View className="flex-row items-start justify-between gap-space-sm">
            <View className="flex-1">
              <Skeleton text="type-item" className="w-1/2" />
              <Skeleton text="type-description" className="w-1/3" />
            </View>
            <Skeleton className="h-7 w-11 rounded-sm" />
          </View>
          <Skeleton text="type-item" className="w-3/4" />
          <View>
            <Skeleton text="type-caption" className="w-2/5" />
            <Skeleton text="type-caption-medium" className="w-1/5" />
          </View>
        </View>
        {children}
      </View>
    </CardSurface>
  );
}
