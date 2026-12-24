import { cn } from "@/utils/cn";
import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";

export type BreakdownRowsSkeletonProps = { hasDetail?: boolean };

export function BreakdownRowsSkeleton({ hasDetail = false }: BreakdownRowsSkeletonProps) {
  const { colors } = useTheme();
  return (
    <Card variant="flush" className="mt-space-xl">
      {[0, 1, 2, 3].map((index) => (
        <View
          key={index}
          className={cn(
            "min-h-row flex-row items-center gap-space-sm px-space-md py-space-sm",
            index > 0 && "border-t border-border",
          )}
        >
          {hasDetail ? null : <Skeleton className="size-3 rounded-full" />}
          <View className="flex-1">
            <Skeleton text="type-row-title" className="w-2/3" />
            {hasDetail ? <Skeleton text="type-caption" className="w-1/3" /> : null}
          </View>
          <Skeleton text="type-description" className="w-8" />
          <Skeleton text="type-row-title" className="w-24" />
          {hasDetail ? null : <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />}
        </View>
      ))}
    </Card>
  );
}
