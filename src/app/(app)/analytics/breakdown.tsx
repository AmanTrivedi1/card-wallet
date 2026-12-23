import { useLocalSearchParams } from "expo-router";
import { useSpendingBreakdown } from "@/features/analytics/hooks/use-spending-breakdown";
import { SpendingBreakdownView } from "@/features/analytics/components/spending-breakdown-view";

export default function SpendingBreakdownScreen() {
  const { month, cardId } = useLocalSearchParams<{ month?: string; cardId?: string }>();
  const breakdown = useSpendingBreakdown(month, cardId);
  return <SpendingBreakdownView breakdown={breakdown} />;
}
