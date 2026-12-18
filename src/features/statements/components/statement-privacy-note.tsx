import { Lock } from "lucide-react-native";
import { Text, View } from "react-native";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type StatementPrivacyNoteProps = {
  className?: string;
};

export function StatementPrivacyNote({ className }: StatementPrivacyNoteProps) {
  const { colors } = useTheme();

  return (
    <View className={cn("flex-row items-center justify-center gap-2", className)}>
      <Lock color={colors.mutedForeground} size={14} strokeWidth={2} />
      <Text className="font-body text-caption text-muted-foreground">
        {STATEMENT_IMPORT_MESSAGES.privacyNote}
      </Text>
    </View>
  );
}
