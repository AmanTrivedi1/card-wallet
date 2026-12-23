import { useAnalyticsDashboard } from "@/features/analytics/hooks/use-analytics-dashboard";
import { AnalyticsDashboardView } from "@/features/analytics/components/analytics-dashboard-view";

export default function AnalyticsScreen() {
  const dashboard = useAnalyticsDashboard();
  return <AnalyticsDashboardView dashboard={dashboard} />;
}
