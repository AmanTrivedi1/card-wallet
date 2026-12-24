import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Skeleton } from "./skeleton";
import { FieldLabel } from "./field-label";

export type FieldSkeletonProps = { label: string; className?: string };

export function FieldSkeleton({ label, className }: FieldSkeletonProps) {
  return (
    <View className={cn("gap-space-xs", className)}>
      <FieldLabel label={label} />
      <Skeleton className="h-input" />
    </View>
  );
}
