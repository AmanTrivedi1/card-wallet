import { Screen } from "@/components/ui/screen";
import { RetryNotice } from "@/components/ui/retry-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SplitSpendingContent } from "./split-spending-content";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingViewProps = { spending: SplitSpendingState };

export function SplitSpendingView({ spending }: SplitSpendingViewProps) {
  const { hasData, hasFailed, isLoading } = spending;
  return (
    <Screen>
      <ScreenHeader back="/analytics" title={messages.titleStart} accent={messages.titleAccent} />
      {hasFailed && (
        <RetryNotice
          className="mt-space-md"
          message={hasData ? messages.refreshFailed : messages.failed}
          isRetrying={spending.isRetrying}
          onRetry={spending.retry}
        />
      )}
      {isLoading && !hasFailed && (
        <LoadingState className="mt-space-4xl" message={messages.loading} />
      )}
      {hasData && <SplitSpendingContent spending={spending} />}
    </Screen>
  );
}
