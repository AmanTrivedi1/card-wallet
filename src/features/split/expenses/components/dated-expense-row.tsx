import { cn } from "@/utils/cn";
import { router } from "expo-router";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { formatMoney } from "@/features/split/shared/money";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import type { LedgerExpense } from "@/features/split/groups/groups.schemas";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";

const month = new Intl.DateTimeFormat("en-GB", { month: "short" });
const CATEGORY_TINTS = {
  dining: "bg-success/15",
  transport: "bg-tint-orange/15",
  groceries: "bg-success/15",
  shopping: "bg-tint-purple/15",
  entertainment: "bg-tint-pink/15",
  accommodation: "bg-tint-rose/15",
  utilities: "bg-tint-blue/15",
  other: "bg-secondary",
};

export type DatedExpenseRowProps = {
  expense: Pick<
    LedgerExpense,
    "id" | "title" | "type" | "occurred_on" | "category" | "total_minor" | "currency"
  >;
  payer: string;
  context?: string;
  /** Positive when the user gets money back. */
  balance: number;
  emptyLabel: string;
};
export function DatedExpenseRow({
  expense,
  payer,
  context,
  balance,
  emptyLabel,
}: DatedExpenseRowProps) {
  const { colors } = useTheme();
  const Icon = CATEGORIES.find((item) => item.key === expense.category)?.icon;
  const isRefund = expense.type === "refund";
  const [positive, negative] = isRefund
    ? [EXPENSE_MESSAGES.receive, EXPENSE_MESSAGES.owe]
    : [messages.lent, messages.borrowed];
  const direction = balance > 0 ? positive : negative;
  const tone = balance > 0 ? "text-success" : "text-destructive";
  return (
    <Pressable
      accessibilityRole="button"
      className="mx-space-md min-h-row flex-row items-center gap-space-xs border-b border-border py-space-xs active:opacity-70"
      onPress={() =>
        router.navigate({
          pathname: "/split/expenses/[expenseId]",
          params: { expenseId: expense.id },
        })
      }
    >
      <View className="w-8 items-center">
        <Text className="type-row-title text-foreground">{expense.occurred_on.slice(-2)}</Text>
        <Text className="type-small text-muted-foreground uppercase">
          {month.format(new Date(expense.occurred_on + "T12:00:00"))}
        </Text>
      </View>
      <View
        className={cn(
          "size-10 items-center justify-center rounded-full",
          CATEGORY_TINTS[expense.category],
        )}
      >
        {Icon && (
          <Icon size={ICON_SIZE.lg} color={colors.foreground} strokeWidth={ICON_STROKE.line} />
        )}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="type-row-title text-foreground">
          {entryTitle(expense.type, expense.title)}
        </Text>
        <Text className="type-small text-muted-foreground" numberOfLines={2}>
          {payer} {isRefund ? EXPENSE_MESSAGES.receivedLabel : EXPENSE_MESSAGES.paidLabel}{" "}
          {formatMoney(expense.total_minor, expense.currency)}
        </Text>
        {context && (
          <Text className="type-small text-muted-foreground" numberOfLines={1}>
            {context}
          </Text>
        )}
      </View>
      <View className="max-w-[38%] items-end">
        {balance === 0 ? (
          <Text className="text-right type-small text-muted-foreground">{emptyLabel}</Text>
        ) : (
          <>
            <Text className={cn("text-right type-small", tone)}>{direction}</Text>
            <Text className={cn("text-right type-row-title", tone)}>
              {formatMoney(Math.abs(balance), expense.currency)}
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}
