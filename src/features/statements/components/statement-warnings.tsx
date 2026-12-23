import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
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
    <Card className={cn("gap-space-sm", className)}>
      {warnings.map((warning) => (
        <View key={warning} className="flex-row gap-space-sm">
          <TriangleAlert color={colors.accent} size={ICON_SIZE.sm} />
          <Text className="flex-1 type-caption text-foreground">
            {STATEMENT_WARNING_MESSAGES[warning]}
          </Text>
        </View>
      ))}
    </Card>
  );
}
