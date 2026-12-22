import { useLocalSearchParams } from "expo-router";
import { SplitSpendingView } from "@/features/analytics/components/split-spending-view";
import { useSplitSpending } from "@/features/analytics/hooks/use-split-spending";

export default function SplitSpendingScreen() {
  const spending = useSplitSpending(useLocalSearchParams());
  return <SplitSpendingView spending={spending} />;
}
