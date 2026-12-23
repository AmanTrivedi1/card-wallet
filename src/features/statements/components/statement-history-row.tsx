import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { ChevronRight, FileText } from "lucide-react-native";
import { formatPaise } from "@/features/statements/utils/money";
import { formatStatementCoverage } from "@/features/statements/utils/statement-date";
import { STATEMENT_HISTORY_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementHistoryItem } from "@/features/statements/utils/statement-history";

export type StatementHistoryRowProps = {
  item: Extract<StatementHistoryItem, { isReadable: true }>;
  onPress: () => void;
  hasDivider: boolean;
};

export function StatementHistoryRow({ item, onPress, hasDivider }: StatementHistoryRowProps) {
  const { colors } = useTheme();
  const period = formatStatementCoverage(item);
  const detail = `${STATEMENT_HISTORY_MESSAGES.transactionCount(item.transactionCount)} · ${STATEMENT_HISTORY_MESSAGES.netSpend(formatPaise(item.netSpendPaise))}`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${period}, ${detail}`}
      onPress={onPress}
      className={cn(
        "min-h-row flex-row items-center gap-space-md px-space-lg py-space-md active:opacity-70",
        hasDivider && "border-t border-border",
      )}
    >
      <FileText color={colors.accent} size={20} strokeWidth={1.8} />
      <View className="flex-1">
        <Text className="font-body-semibold text-md text-foreground">{period}</Text>
        <Text className="mt-space-3xs font-body text-caption text-muted-foreground">{detail}</Text>
      </View>
      <ChevronRight color={colors.mutedForeground} size={18} strokeWidth={2} />
    </Pressable>
  );
}
