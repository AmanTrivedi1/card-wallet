import { Screen } from "@/components/ui/screen";
import { Skeleton } from "@/components/ui/skeleton";
import { RetryNotice } from "@/components/ui/retry-notice";
import { FilterButton } from "@/components/ui/filter-button";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { SplitSpendingContent } from "./split-spending-content";
import { SplitSpendingSkeleton } from "./split-spending-skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SplitSpendingFilterSheet } from "./split-spending-filter-sheet";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type {
  SplitSpendingState,
  SplitSpendingTab,
} from "@/features/analytics/hooks/use-split-spending";

const TABS: readonly { value: SplitSpendingTab; label: string }[] = [
  { value: "trends", label: messages.trends },
  { value: "categories", label: messages.categories },
  { value: "totals", label: messages.totals },
];

export type SplitSpendingViewProps = { spending: SplitSpendingState };

export function SplitSpendingView({ spending }: SplitSpendingViewProps) {
  const { hasData, hasFailed, month, view } = spending;
  const isLoading = spending.isLoading && !hasFailed;
  return (
    <Screen>
      <ScreenHeader
        back="/analytics"
        title={messages.titleStart}
        accent={messages.titleAccent}
        subtitle={hasData ? spending.summary : undefined}
        action={
          <FilterButton
            value={hasData ? spending.summary : undefined}
            isActive={hasData && spending.isFiltered}
            onPress={hasData ? spending.openFilters : undefined}
          />
        }
      />
      {hasFailed && (
        <RetryNotice
          isFirstLoad={!hasData}
          className="mt-space-md"
          message={hasData ? messages.refreshFailed : messages.failed}
          isRetrying={spending.isRetrying}
          onRetry={spending.retry}
        />
      )}
      {isLoading && (
        <SkeletonGroup isSilent>
          <Skeleton text="type-description" className="mt-space-xs w-1/2" />
        </SkeletonGroup>
      )}
      {(hasData || isLoading) && (
        <SegmentedControl
          className="mt-space-md"
          segments={TABS}
          value={view}
          onChange={spending.setView}
        />
      )}
      {isLoading && <SplitSpendingSkeleton view={view} month={month} />}
      {hasData && <SplitSpendingContent spending={spending} />}
      {spending.isFiltering && <SplitSpendingFilterSheet spending={spending} />}
    </Screen>
  );
}
