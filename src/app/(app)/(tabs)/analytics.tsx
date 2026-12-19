import { AnalyticsDashboardView } from "@/features/analytics/components/analytics-dashboard-view";
import { useAnalyticsDashboard } from "@/features/analytics/hooks/use-analytics-dashboard";

export default function AnalyticsScreen() {
  const dashboard = useAnalyticsDashboard();
  return <AnalyticsDashboardView dashboard={dashboard} />;
}
