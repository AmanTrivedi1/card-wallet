import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Mail, ReceiptText, Smartphone } from "lucide-react-native";
import { useConnectGmail } from "@/features/statements/hooks/use-gmail";
import { GMAIL_MESSAGES as messages } from "@/features/statements/statements.messages";

const FACTS = [
  { icon: Mail, text: messages.factPermission },
  { icon: ReceiptText, text: messages.factSearch },
  { icon: Smartphone, text: messages.factPrivate },
];

export default function ConnectGmailScreen() {
  const { colors } = useTheme();
  const { connect, isConnecting, error, choosePdf } = useConnectGmail();
  return (
    <FormScreen
      contentClassName="gap-space-md"
      action={{ title: messages.continue, loading: isConnecting, onPress: connect }}
      actionHint={error ? <Notice message={error} /> : undefined}
    >
      <ScreenHeader
        back="/analytics"
        title={messages.connectTitleStart}
        accent={messages.connectTitleAccent}
      />
      <View className="gap-space-2xs">
        <Text className="type-item text-foreground">{messages.connectHeading}</Text>
        <Text className="type-description text-muted-foreground">{messages.connectBody}</Text>
      </View>
      <Card variant="list">
        {FACTS.map(({ icon: Icon, text }, index) => (
          <View
            key={text}
            className={cn(
              "min-h-row flex-row items-center gap-space-md py-space-sm",
              index > 0 && "border-t border-border",
            )}
          >
            <Icon color={colors.accent} size={ICON_SIZE.lg} />
            <Text className="min-w-0 flex-1 type-body text-foreground">{text}</Text>
          </View>
        ))}
      </Card>
      <Text className="type-caption text-muted-foreground">{messages.unverified}</Text>
      <Button
        variant="link"
        title={messages.choosePdf}
        disabled={isConnecting}
        onPress={choosePdf}
      />
    </FormScreen>
  );
}
