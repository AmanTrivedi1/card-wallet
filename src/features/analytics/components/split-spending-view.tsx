import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { ActivityIndicator } from "react-native";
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
        <>
          <Notice
            className="mt-space-md"
            message={hasData ? messages.refreshFailed : messages.failed}
          />
          <Button title={messages.retry} variant="link" onPress={spending.retry} />
        </>
      )}
      {isLoading && !hasFailed && (
        <ActivityIndicator
          accessibilityLabel={messages.loading}
          className="mt-space-4xl text-accent"
        />
      )}
      {hasData && <SplitSpendingContent spending={spending} />}
    </Screen>
  );
}
