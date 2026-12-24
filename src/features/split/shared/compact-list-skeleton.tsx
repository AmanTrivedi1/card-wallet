import { cn } from "@/utils/cn";
import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export type CompactListSkeletonProps = { label: string; className?: string };

/** Matches a labelled card of CompactRow, as in the Groups and Friends lists. */
export function CompactListSkeleton({ label, className }: CompactListSkeletonProps) {
  return (
    <SkeletonGroup className={cn("gap-space-sm", className)}>
      <FieldLabel label={label} />
      <Card variant="list">
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            className={cn(
              "min-h-row flex-row items-center gap-space-xs py-space-xs",
              index > 0 && "border-t border-border",
            )}
          >
            <Skeleton className="size-9 rounded-full" />
            <View className="flex-1">
              <Skeleton text="type-row-title" className="w-1/2" />
              <Skeleton text="type-description" className="w-1/4" />
            </View>
            <View className="items-end">
              <Skeleton text="type-small" className="w-12" />
              <Skeleton text="type-row-title" className="w-16" />
            </View>
          </View>
        ))}
      </Card>
    </SkeletonGroup>
  );
}
