import { Text, View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { openPrivacyPolicy } from "@/lib/privacy-policy";
import { InfoButton } from "@/components/ui/info-button";
import { Info, Mail, ReceiptText, Smartphone, Upload } from "lucide-react-native";
import { GMAIL_INFO_MESSAGES as messages } from "@/features/statements/statements.messages";

const FACTS = [
  { icon: Mail, title: messages.permission, text: messages.permissionReason },
  { icon: ReceiptText, title: messages.search, text: messages.searchDetail },
  { icon: Smartphone, title: messages.private, text: messages.privateDetail },
  { icon: Info, title: messages.warning, text: messages.warningReason },
  { icon: Upload, title: messages.older, text: messages.olderDetail },
];

export function GmailInfoButton() {
  const { colors } = useTheme();
  return (
    <InfoButton title={messages.title}>
      <View className="mt-space-md gap-space-md">
        {FACTS.map(({ icon: Icon, title, text }) => (
          <View key={title} className="flex-row gap-space-sm">
            <Icon color={colors.accent} size={ICON_SIZE.lg} />
            <View className="min-w-0 flex-1 gap-space-3xs">
              <Text className="type-strong text-foreground">{title}</Text>
              <Text className="type-description text-muted-foreground">{text}</Text>
            </View>
          </View>
        ))}
        <Button
          variant="link"
          accessibilityRole="link"
          title={messages.policy}
          onPress={openPrivacyPolicy}
        />
      </View>
    </InfoButton>
  );
}
