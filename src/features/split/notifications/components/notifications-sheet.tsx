import { X } from "lucide-react-native";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { IconButton } from "@/components/ui/icon-button";
import { RetryNotice } from "@/components/ui/retry-notice";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { SettingsRow } from "@/components/ui/settings-row";
import { NOTIFICATION_MESSAGES as messages } from "@/features/split/notifications/notifications.messages";
import type { useNotificationsSheet } from "@/features/split/notifications/hooks/use-notifications-sheet";

const KINDS = ["expenses", "comments", "payments"] as const;

export type NotificationsSheetProps = { notifications: ReturnType<typeof useNotificationsSheet> };

export function NotificationsSheet({ notifications }: NotificationsSheetProps) {
  const { isOpen, isBlocked, settings, close, allow } = notifications;
  const { value: choices, isSaving, save } = settings;

  return (
    <BottomSheet isOpen={isOpen} onClose={close}>
      <View className="gap-space-md">
        <View className="flex-row items-center gap-space-xs">
          <Text accessibilityRole="header" className="flex-1 type-title text-foreground">
            {messages.title}
          </Text>
          <IconButton icon={X} label={messages.close} onPress={close} />
        </View>
        <Text className="type-description text-muted-foreground">
          {isBlocked ? messages.blocked : messages.hint}
        </Text>
        {isBlocked ? (
          <Button title={messages.allow} onPress={allow} />
        ) : settings.isLoadingError ? (
          <RetryNotice
            message={messages.loadError}
            isRetrying={settings.isRetrying}
            onRetry={settings.retry}
          />
        ) : (
          <Card variant="flush">
            {KINDS.map((kind, index) => (
              <SettingsRow
                key={kind}
                {...messages.kinds[kind]}
                hasDivider={index > 0}
                isOn={choices?.[kind] ?? true}
                disabled={!choices || isSaving}
                onPress={() => choices && save({ ...choices, [kind]: !choices[kind] })}
              />
            ))}
          </Card>
        )}
        {settings.hasFailed ? <Notice message={messages.saveFailed} /> : null}
      </View>
    </BottomSheet>
  );
}
