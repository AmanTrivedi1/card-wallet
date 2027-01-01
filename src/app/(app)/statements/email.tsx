import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { IconButton } from "@/components/ui/icon-button";
import { Check, Mail, Upload } from "lucide-react-native";
import { StatusBadge } from "@/components/ui/status-badge";
import { SettingsRow } from "@/components/ui/settings-row";
import { ScreenHeader } from "@/components/ui/screen-header";
import { GmailLogo } from "@/features/statements/components/gmail-logo";
import { useEmailStatements } from "@/features/statements/hooks/use-gmail";
import { FoundStatements } from "@/features/statements/components/found-statements";
import { GmailInfoButton } from "@/features/statements/components/gmail-info-button";
import { GMAIL_MESSAGES as messages } from "@/features/statements/statements.messages";
import { GmailAccountSheet } from "@/features/statements/components/gmail-account-sheet";

export default function EmailStatementsScreen() {
  const { colors } = useTheme();
  const page = useEmailStatements();
  const { connection } = page;
  return (
    <Screen>
      <ScreenHeader
        back="/analytics"
        title=""
        accent={messages.title}
        action={
          <View className="flex-row">
            <IconButton
              icon={Upload}
              label={messages.choosePdf}
              color={colors.mutedForeground}
              onPress={page.choosePdf}
            />
            <GmailInfoButton />
          </View>
        }
      />
      {page.isLoading ? null : (
        <View className="mt-space-md flex-1 gap-space-md">
          {page.problem ? <Notice message={page.problem} /> : null}
          <FoundStatements />
          <Card variant="flush">
            <SettingsRow
              picture={<GmailLogo />}
              label={messages.account}
              description={page.accountStatus}
              onPress={connection ? page.openAccount : undefined}
              action={
                connection ? undefined : (
                  <Button
                    title={messages.connect}
                    loading={page.isConnecting}
                    onPress={page.connect}
                  />
                )
              }
            />
          </Card>
          {connection?.hasAccessEnded ? (
            <Button title={messages.reconnect} loading={page.isConnecting} onPress={page.connect} />
          ) : null}
          {connection ? null : (
            <Text className="text-center type-caption text-muted-foreground">
              {messages.permission}
            </Text>
          )}
          {connection?.found.length || connection?.hasAccessEnded ? null : (
            <View className="flex-1 justify-center">
              <StatusBadge
                icon={connection ? Check : Mail}
                title={connection ? messages.emptyStart : messages.introStart}
                accent={connection ? messages.emptyAccent : messages.introAccent}
                message={connection ? messages.emptyBody : messages.introBody}
              />
            </View>
          )}
        </View>
      )}
      {connection ? (
        <GmailAccountSheet
          connection={connection}
          isOpen={page.isAccountOpen}
          onClose={page.closeAccount}
          onCheck={page.check}
          onDisconnect={page.disconnect}
          isDisconnecting={page.isDisconnecting}
        />
      ) : null}
    </Screen>
  );
}
