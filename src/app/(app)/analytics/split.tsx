import { useLocalSearchParams } from "expo-router";
import { useSplitSpending } from "@/features/analytics/hooks/use-split-spending";
import { SplitSpendingView } from "@/features/analytics/components/split-spending-view";

export default function SplitSpendingScreen() {
  const spending = useSplitSpending(useLocalSearchParams());
  return <SplitSpendingView spending={spending} />;
}
