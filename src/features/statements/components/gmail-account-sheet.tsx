import { GmailLogo } from "./gmail-logo";
import { Text, View } from "react-native";
import { formatDateTime } from "@/utils/date";
import { RefreshCw } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { SettingsRow } from "@/components/ui/settings-row";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { GmailConnection } from "@/lib/gmail-connection";
import { GMAIL_MESSAGES as messages } from "@/features/statements/statements.messages";

export type GmailAccountSheetProps = {
  connection: GmailConnection;
  isOpen: boolean;
  onClose: () => void;
  onCheck: () => void;
  onDisconnect: () => void;
  isDisconnecting: boolean;
};

export function GmailAccountSheet({
  connection,
  isOpen,
  onClose,
  onCheck,
  onDisconnect,
  isDisconnecting,
}: GmailAccountSheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <View className="-mx-space-lg">
        <SettingsRow
          picture={<GmailLogo />}
          label={connection.email}
          description={
            connection.checkedAtMs
              ? messages.checked(formatDateTime(new Date(connection.checkedAtMs)))
              : messages.notChecked
          }
        />
      </View>
      <View className="mt-space-md gap-space-sm">
        {connection.hasAccessEnded ? null : (
          <Button variant="secondary" icon={RefreshCw} title={messages.check} onPress={onCheck} />
        )}
        <Button
          variant="destructive"
          title={messages.disconnect}
          loading={isDisconnecting}
          onPress={onDisconnect}
        />
        <Text className="text-center type-caption text-muted-foreground">
          {messages.disconnectHint}
        </Text>
      </View>
    </BottomSheet>
  );
}
