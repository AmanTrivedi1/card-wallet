import { RetryNotice } from "@/components/ui/retry-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

export type AnalyticsLoadStateProps = { isLoading: boolean; onRetry: () => void };

export function AnalyticsLoadState({ isLoading, onRetry }: AnalyticsLoadStateProps) {
  if (isLoading)
    return <LoadingState className="mt-space-4xl" message={ANALYTICS_MESSAGES.loading} />;
  return (
    <RetryNotice
      className="mt-space-3xl"
      message={ANALYTICS_MESSAGES.loadFailed}
      onRetry={onRetry}
    />
  );
}
