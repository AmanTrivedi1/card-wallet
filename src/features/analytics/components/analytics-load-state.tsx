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
      <View accessibilityLiveRegion="polite" className="mt-space-4xl items-center gap-space-sm">
        <ActivityIndicator color={colors.accent} />
        <Text className="font-body text-sm text-muted-foreground">
          {ANALYTICS_MESSAGES.loading}
        </Text>
      </View>
    );
  }
  return (
    <View className="mt-space-3xl gap-space-md">
      <Notice message={ANALYTICS_MESSAGES.loadFailed} />
      {onRetry ? (
        <Button variant="secondary" title={ANALYTICS_MESSAGES.retry} onPress={onRetry} />
      ) : null}
    </View>
  );
}
