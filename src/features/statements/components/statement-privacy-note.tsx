import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Lock } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";

export type StatementPrivacyNoteProps = {
  className?: string;
};

export function StatementPrivacyNote({ className }: StatementPrivacyNoteProps) {
  const { colors } = useTheme();

  return (
    <View className={cn("flex-row items-center justify-center gap-space-xs", className)}>
      <Lock color={colors.mutedForeground} size={ICON_SIZE.xs} />
      <Text className="type-caption text-muted-foreground">
        {STATEMENT_IMPORT_MESSAGES.privacyNote}
      </Text>
    </View>
  );
}
