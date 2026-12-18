import { Lock } from "lucide-react-native";
import { Text, View } from "react-native";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";

export function StatementPrivacyNote() {
  const { colors } = useTheme();

  return (
    <View className="flex-row items-center justify-center gap-2">
      <Lock color={colors.mutedForeground} size={14} strokeWidth={2} />
      <Text className="font-body text-caption text-muted-foreground">
        {STATEMENT_IMPORT_MESSAGES.privacyNote}
      </Text>
    </View>
  );
}
