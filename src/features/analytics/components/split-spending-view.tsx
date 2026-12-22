import { ActivityIndicator, Text } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SplitSpendingContent } from "./split-spending-content";

export type SplitSpendingViewProps = { spending: SplitSpendingState };

export function SplitSpendingView({ spending }: SplitSpendingViewProps) {
  const { hasData, hasFailed, isLoading } = spending;
  return (
    <Screen contentClassName="pt-6">
      <BackButton fallback="/analytics" />
      <Text
        accessibilityRole="header"
        className="mt-4 font-display text-display-md tracking-display text-foreground"
      >
        {messages.titleStart}
        <AccentText>{messages.titleAccent}</AccentText>
      </Text>
      {hasFailed && (
        <>
          <Notice className="mt-4" message={hasData ? messages.refreshFailed : messages.failed} />
          <Button title={messages.retry} variant="link" onPress={spending.retry} />
        </>
      )}
      {isLoading && !hasFailed && (
        <ActivityIndicator accessibilityLabel={messages.loading} className="mt-10 text-accent" />
      )}
      {hasData && <SplitSpendingContent spending={spending} />}
    </Screen>
  );
}
