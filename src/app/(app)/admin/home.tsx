import { View } from "react-native";
import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Screen } from "@/components/ui/screen";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { SettingsRow } from "@/components/ui/settings-row";
import { ScreenHeader } from "@/components/ui/screen-header";
import { PauseCard } from "@/features/admin/components/pause-card";
import { AdminStats } from "@/features/admin/components/admin-stats";
import { HeartPulse, History, Send, Users } from "lucide-react-native";
import { useAdminSummary, useAppHealth } from "@/features/admin/hooks/use-admin";
import { ADMIN_MESSAGES as messages, HEALTH_MESSAGES } from "@/features/admin/admin.messages";

export default function AdminScreen() {
  const { colors } = useTheme();
  const query = useAdminSummary();
  const health = useAppHealth();
  return (
    <Screen
      contentClassName="gap-space-md"
      onRefresh={() => Promise.all([query.refetch(), health.refetch()])}
    >
      <ScreenHeader back="/profile" title={messages.homeStart} accent={messages.homeAccent} />
      {query.isLoadingError || query.isRefetchError ? (
        <RetryNotice
          message={query.isLoadingError ? messages.loadFailed : messages.refreshFailed}
          isFirstLoad={query.isLoadingError}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {query.isLoadingError ? null : <AdminStats summary={query.data} />}
      <View className="gap-space-xs">
        <FieldLabel label={messages.manage} />
        <Card variant="flush">
          <SettingsRow
            picture={<Send color={colors.accent} size={ICON_SIZE.lg} />}
            label={messages.sendRow}
            description={messages.sendRowHint}
            onPress={() => router.navigate("/admin/message")}
          />
          <SettingsRow
            hasDivider
            picture={<Users color={colors.accent} size={ICON_SIZE.lg} />}
            label={messages.peopleRow}
            description={messages.peopleRowHint}
            onPress={() => router.navigate("/admin/people")}
          />
          <SettingsRow
            hasDivider
            picture={<History color={colors.accent} size={ICON_SIZE.lg} />}
            label={messages.historyRow}
            description={messages.historyRowHint}
            onPress={() => router.navigate("/admin/history")}
          />
          <SettingsRow
            hasDivider
            picture={<HeartPulse color={colors.accent} size={ICON_SIZE.lg} />}
            label={HEALTH_MESSAGES.row}
            description={health.rowStatus}
            descriptionTone={health.rowTone}
            onPress={() => router.navigate("/admin/health")}
          />
        </Card>
      </View>
      {query.data ? (
        <View className="gap-space-xs">
          <FieldLabel label={messages.emergency} />
          <PauseCard isPaused={query.data.isPaused} />
        </View>
      ) : null}
    </Screen>
  );
}
