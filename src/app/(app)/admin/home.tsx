import { View } from "react-native";
import { router } from "expo-router";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Screen } from "@/components/ui/screen";
import { Send, Users } from "lucide-react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { SettingsRow } from "@/components/ui/settings-row";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useAdminSummary } from "@/features/admin/hooks/use-admin";
import { AdminStats } from "@/features/admin/components/admin-stats";
import { ADMIN_MESSAGES as messages } from "@/features/admin/admin.messages";

export default function AdminScreen() {
  const { colors } = useTheme();
  const query = useAdminSummary();
  return (
    <Screen contentClassName="gap-space-md" onRefresh={query.refetch}>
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
        </Card>
      </View>
    </Screen>
  );
}
