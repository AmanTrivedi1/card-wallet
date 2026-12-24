import { View } from "react-native";
import { CHART_HEIGHT } from "./spend-trend-bars";
import { Skeleton } from "@/components/ui/skeleton";

const BAR_HEIGHTS = ["40%", "65%", "50%", "80%", "55%", "70%"] as const;

/** Matches SpendTrendBars. */
export function TrendBarsSkeleton() {
  return (
    <View className="mt-space-lg flex-row items-end gap-space-xs">
      {BAR_HEIGHTS.map((height) => (
        <View key={height} className="flex-1 items-center gap-space-xs">
          <View className="w-full justify-end" style={{ height: CHART_HEIGHT }}>
            <View className="w-full rounded-t-md bg-track" style={{ height }} />
          </View>
          <Skeleton text="type-small" className="w-2/3" />
        </View>
      ))}
    </View>
  );
}
