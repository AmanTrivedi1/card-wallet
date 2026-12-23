import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ActivityIndicator, Text, View } from "react-native";
import { ANALYTICS_MESSAGES } from "@/features/analytics/analytics.messages";

export type AnalyticsLoadStateProps = {
  isLoading: boolean;
  onRetry?: () => void;
};

export function AnalyticsLoadState({ isLoading, onRetry }: AnalyticsLoadStateProps) {
  const { colors } = useTheme();

  if (isLoading) {
    return (
      <View accessibilityLiveRegion="polite" className="mt-10 items-center gap-3">
        <ActivityIndicator color={colors.accent} />
        <Text className="font-body text-sm text-muted-foreground">
          {ANALYTICS_MESSAGES.loading}
        </Text>
      </View>
    );
  }
  return (
    <View className="mt-8 gap-4">
      <Notice message={ANALYTICS_MESSAGES.loadFailed} />
      {onRetry ? (
        <Button variant="secondary" title={ANALYTICS_MESSAGES.retry} onPress={onRetry} />
      ) : null}
    </View>
  );
}
