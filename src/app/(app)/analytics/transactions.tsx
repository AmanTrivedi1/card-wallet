import { useLocalSearchParams } from "expo-router";
import { useAnalyticsTransactions } from "@/features/analytics/hooks/use-analytics-transactions";
import { AnalyticsTransactionsView } from "@/features/analytics/components/analytics-transactions-view";

export default function AnalyticsTransactionsScreen() {
  const params = useLocalSearchParams<{
    month?: string;
    statementId?: string;
    cardId?: string;
    category?: string;
  }>();
  const history = useAnalyticsTransactions(params);
  return <AnalyticsTransactionsView history={history} />;
}
