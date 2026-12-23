import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { formatDayMonth } from "@/utils/date";
import { Pressable, Text, View } from "react-native";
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
  const rowClassName = cn(
    "flex-row items-center gap-space-md rounded-xl border border-border bg-card p-card",
    className,
  );

  const content = (
    <>
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={20} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
          {transaction.description}
        </Text>
        <Text className="mt-space-3xs font-body text-caption text-muted-foreground">{detail}</Text>
      </View>
      <Text
        className={cn(
          "font-body-semibold text-base",
          isCredit ? "text-success" : "text-foreground",
        )}
      >
        {amount}
      </Text>
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label} className={rowClassName}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={CATEGORY_MESSAGES.changeCategory}
      onPress={onPress}
      className={cn(rowClassName, "active:opacity-70")}
    >
      {content}
    </Pressable>
  );
}
