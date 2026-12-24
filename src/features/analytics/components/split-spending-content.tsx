import { SplitTrend } from "./split-trend";
import { SplitTotals } from "./split-totals";
import { Button } from "@/components/ui/button";
import { SplitCategories } from "./split-categories";
import { EmptyState } from "@/components/ui/empty-state";
import { peopleIllustration } from "@/components/ui/illustrations";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingContentProps = { spending: SplitSpendingState };

export function SplitSpendingContent({ spending }: SplitSpendingContentProps) {
  const { isEmpty, view } = spending;
  if (isEmpty)
    return (
      <EmptyState
        className="mt-space-xl"
        illustration={peopleIllustration}
        title={messages.emptyTitle}
        accent={messages.emptyAccent}
        description={messages.empty}
      />
    );
  return (
    <>
      {view === "trends" && <SplitTrend spending={spending} />}
      {view === "categories" && <SplitCategories spending={spending} />}
      {view === "totals" && <SplitTotals spending={spending} />}
      <Button
        className="mt-space-md"
        title={messages.viewExpenses}
        variant="link"
        onPress={() => spending.openSearch()}
      />
    </>
  );
}
