import { cn } from "@/utils/cn";
import { View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";

export function StatementHistorySkeleton() {
  const { colors } = useTheme();
  return (
    <SkeletonGroup>
      {[0, 1].map((index) => (
        <View
          key={index}
          className={cn(
            "min-h-row flex-row items-center gap-space-md px-space-lg py-space-md",
            index > 0 && "border-t border-border",
          )}
        >
          <Skeleton className="size-5 rounded-sm" />
          <View className="flex-1">
            <Skeleton text="type-row-title" className="w-1/2" />
            <Skeleton text="type-caption" className="mt-space-3xs w-3/4" />
          </View>
          <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} />
        </View>
      ))}
    </SkeletonGroup>
  );
}
