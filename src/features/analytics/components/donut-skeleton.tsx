import { View } from "react-native";
import { Skeleton } from "@/components/ui/skeleton";
import { DONUT_RADIUS, DONUT_SIZE, DONUT_THICKNESS } from "./donut-chart";

/** Matches DonutChart. */
export function DonutSkeleton() {
  return (
    <View
      className="items-center justify-center self-center"
      style={{ width: DONUT_SIZE, height: DONUT_SIZE }}
    >
      <View
        className="absolute rounded-full border-track"
        style={{ width: DONUT_RADIUS * 2, height: DONUT_RADIUS * 2, borderWidth: DONUT_THICKNESS }}
      />
      <Skeleton text="type-amount-sm" className="w-24" />
      <Skeleton text="type-caption" className="w-16" />
    </View>
  );
}
