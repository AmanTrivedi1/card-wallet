import { useLocalSearchParams } from "expo-router";
import { useCardAnalytics } from "@/features/analytics/hooks/use-card-analytics";
import { CardAnalyticsView } from "@/features/analytics/components/card-analytics-view";

export default function CardAnalyticsScreen() {
  const { cardId, month } = useLocalSearchParams<{ cardId: string; month?: string }>();
  const analytics = useCardAnalytics(cardId, month);
  return <CardAnalyticsView analytics={analytics} />;
}
