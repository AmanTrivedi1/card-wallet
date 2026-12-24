import { Text, View } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Lock } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";

export function EncryptedNote() {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center justify-center gap-space-xs">
      <Lock color={colors.success} size={ICON_SIZE.xs} />
      <Text className="type-caption text-muted-foreground">
        {CARD_SCREEN_MESSAGES.encryptedBeforeSave}
      </Text>
    </View>
  );
}
