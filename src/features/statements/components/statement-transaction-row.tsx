import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { formatDayMonth } from "@/utils/date";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { formatPaise } from "@/features/statements/utils/money";
import { CATEGORY_ICONS, KIND_ICONS } from "./transaction-icons";
import { toLocalDate } from "@/features/statements/utils/statement-date";
import type { AppCategory, StatementTransaction } from "@/features/statements/statements.types";
import {
  APP_CATEGORY_LABELS,
  CATEGORY_MESSAGES,
  TRANSACTION_KIND_LABELS,
} from "@/features/statements/statements.messages";

export type StatementTransactionRowProps = {
  transaction: StatementTransaction;
  category: AppCategory | null;
  leadingDetail?: string;
  onPress?: () => void;
  className?: string;
};

export function StatementTransactionRow({
  transaction,
  category,
  leadingDetail,
  onPress,
  className,
}: StatementTransactionRowProps) {
  const { colors } = useTheme();
  const Icon = category ? CATEGORY_ICONS[category] : KIND_ICONS[transaction.kind];
  const isCredit = transaction.direction === "credit";
  const detail = [
    leadingDetail ?? formatDayMonth(toLocalDate(transaction.date)),
    transaction.kind === "purchase" ? null : TRANSACTION_KIND_LABELS[transaction.kind],
    category ? APP_CATEGORY_LABELS[category] : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const amount = `${isCredit ? "+" : ""}${formatPaise(transaction.amountPaise)}`;
  const label = `${transaction.description}, ${detail}, ${amount}`;
  return (
    <Card
      accessible
      accessibilityLabel={label}
      accessibilityHint={onPress ? CATEGORY_MESSAGES.changeCategory : undefined}
      onPress={onPress}
      className={cn("flex-row items-center gap-space-md", className)}
    >
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={ICON_SIZE.lg} strokeWidth={ICON_STROKE.line} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="type-item text-foreground">
          {transaction.description}
        </Text>
        <Text className="mt-space-3xs type-caption text-muted-foreground">{detail}</Text>
      </View>
      <Text className={cn("type-item", isCredit ? "text-success" : "text-foreground")}>
        {amount}
      </Text>
    </Card>
  );
}
