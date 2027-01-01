import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { MailX } from "lucide-react-native";
import { formatDateTime } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { FieldLabel } from "@/components/ui/field-label";
import { SettingsRow } from "@/components/ui/settings-row";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { useGmailSettings } from "@/features/statements/hooks/use-gmail";
import { FoundStatements } from "@/features/statements/components/found-statements";
import { GMAIL_MESSAGES as messages } from "@/features/statements/statements.messages";

export default function EmailStatementsScreen() {
  const gmail = useGmailSettings();
  const { connection } = gmail;
  return (
    <Screen>
      <ScreenHeader back="/profile" title={messages.titleStart} accent={messages.titleAccent} />
      {connection ? (
        <View className="mt-space-md gap-space-md">
          {connection.hasAccessEnded ? (
            <Notice message={`${messages.reconnectTitle}. ${messages.reconnectBody}.`} />
          ) : gmail.checkError ? (
            <Notice message={gmail.checkError} />
          ) : null}
          <View className="gap-space-xs">
            <FieldLabel label={messages.account} />
            <Card variant="flush">
              <SettingsRow
                label={connection.email}
                description={
                  connection.checkedAtMs
                    ? messages.checked(formatDateTime(new Date(connection.checkedAtMs)))
                    : messages.notChecked
                }
              />
              <SettingsRow
                hasDivider
                label={messages.disconnect}
                disabled={gmail.isChecking}
                onPress={gmail.openDisconnect}
              />
            </Card>
          </View>
          <Button
            variant="secondary"
            title={connection.hasAccessEnded ? messages.reconnect : messages.check}
            loading={gmail.isChecking}
            onPress={connection.hasAccessEnded ? gmail.reconnect : gmail.check}
          />
          <FoundStatements />
          <Text className="type-caption text-muted-foreground">{messages.onlyNew}</Text>
        </View>
      ) : null}
      <ConfirmSheet
        isOpen={gmail.isDisconnectOpen}
        onClose={gmail.closeDisconnect}
        onConfirm={gmail.disconnect}
        icon={MailX}
        title={messages.disconnectTitle}
        accent={messages.account}
        message={messages.disconnectBody}
        confirmLabel={messages.disconnect}
        cancelLabel={messages.keep}
        isConfirming={gmail.isDisconnecting}
      />
    </Screen>
  );
}
