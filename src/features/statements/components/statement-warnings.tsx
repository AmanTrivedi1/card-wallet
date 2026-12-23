import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { TriangleAlert } from "lucide-react-native";
import { STATEMENT_WARNING_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementWarning } from "@/features/statements/utils/validate-statement";

export type StatementWarningsProps = {
  warnings: StatementWarning[];
  className?: string;
};

export function StatementWarnings({ warnings, className }: StatementWarningsProps) {
  const { colors } = useTheme();
  if (warnings.length === 0) {
    return null;
  }

  return (
    <View className={cn("gap-space-sm rounded-xl border border-border bg-card p-card", className)}>
      {warnings.map((warning) => (
        <View key={warning} className="flex-row gap-space-sm">
          <TriangleAlert color={colors.accent} size={16} strokeWidth={2} />
          <Text className="flex-1 font-body text-caption text-foreground">
            {STATEMENT_WARNING_MESSAGES[warning]}
          </Text>
        </View>
      ))}
    </View>
  );
}
