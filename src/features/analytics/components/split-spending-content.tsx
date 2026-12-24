import { Text } from "react-native";
import { SplitTrend } from "./split-trend";
import { SplitTotals } from "./split-totals";
import { Button } from "@/components/ui/button";
import { SplitCategories } from "./split-categories";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingContentProps = { spending: SplitSpendingState };

export function SplitSpendingContent({ spending }: SplitSpendingContentProps) {
  const { isEmpty, view } = spending;
  if (isEmpty)
    return (
      <Text className="mt-space-3xl type-caption text-muted-foreground">{messages.empty}</Text>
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
