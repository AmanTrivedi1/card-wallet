import { View } from "react-native";
import { CardFrame } from "./card-frame";
import { Card } from "@/components/ui/card";
import type { PropsWithChildren } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export type CardFaceSkeletonProps = PropsWithChildren<{ className?: string }>;

export function CardFaceSkeleton({ className, children }: CardFaceSkeletonProps) {
  return (
    <Card variant="flush" className={className}>
      <CardFrame>
        <View className="grow justify-between gap-space-md p-space-lg">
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
      </CardFrame>
    </Card>
  );
}
