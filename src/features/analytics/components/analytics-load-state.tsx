import type { ReactElement } from "react";
import { RetryNotice } from "@/components/ui/retry-notice";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

export type AnalyticsLoadStateProps = {
  isLoading: boolean;
  /** Matches the content that is about to appear. */
  skeleton: ReactElement;
  onRetry: () => void;
};

export function AnalyticsLoadState({ isLoading, skeleton, onRetry }: AnalyticsLoadStateProps) {
  if (isLoading) return skeleton;
  return (
    <RetryNotice
      className="mt-space-3xl"
      message={ANALYTICS_MESSAGES.loadFailed}
      onRetry={onRetry}
    />
  );
}
