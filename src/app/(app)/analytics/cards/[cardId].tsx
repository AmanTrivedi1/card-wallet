import { useLocalSearchParams } from "expo-router";
import { CardAnalyticsView } from "@/features/analytics/components/card-analytics-view";
import { useCardAnalytics } from "@/features/analytics/hooks/use-card-analytics";

export default function CardAnalyticsScreen() {
  const { cardId, month } = useLocalSearchParams<{ cardId: string; month?: string }>();
  const analytics = useCardAnalytics(cardId, month);
  return <CardAnalyticsView analytics={analytics} />;
}
