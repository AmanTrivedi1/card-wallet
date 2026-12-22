import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { GROUP_MESSAGES as messages } from "@/features/split/groups/groups.messages";
import type { LedgerExpense } from "@/features/split/groups/groups.schemas";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";
import { formatMoney } from "./money";

const month = new Intl.DateTimeFormat("en-GB", { month: "short" });
const CATEGORY_TINTS = {
  dining: "bg-success/15",
  transport: "bg-orange-400/15",
  groceries: "bg-success/15",
  shopping: "bg-purple-400/15",
  entertainment: "bg-pink-400/15",
  accommodation: "bg-rose-400/15",
  utilities: "bg-blue-400/15",
  other: "bg-secondary",
};

export type DatedExpenseRowProps = {
  expense: Pick<
    LedgerExpense,
    "id" | "title" | "type" | "occurred_on" | "category" | "total_minor" | "currency"
  >;
  payer: string;
  /** Where the expense belongs, when the list mixes several groups. */
  context?: string;
  /** Positive when the user gets money back. */
  balance: number;
  /** Shown instead of an amount when the balance is zero. */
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
      className="mx-4 min-h-16 flex-row items-center gap-2 border-b border-border py-2 active:opacity-70"
      onPress={() =>
        router.navigate({
          pathname: "/split/expenses/[expenseId]",
          params: { expenseId: expense.id },
        })
      }
    >
      <View className="w-8 items-center">
        <Text className="font-body-semibold text-md text-foreground">
          {expense.occurred_on.slice(-2)}
        </Text>
        <Text className="font-body text-xs text-muted-foreground uppercase">
          {month.format(new Date(expense.occurred_on + "T12:00:00"))}
        </Text>
      </View>
      <View
        className={cn(
          "size-10 items-center justify-center rounded-full",
          CATEGORY_TINTS[expense.category],
        )}
      >
        {Icon && <Icon size={20} color={colors.foreground} strokeWidth={1.6} />}
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-md text-foreground">
          {entryTitle(expense.type, expense.title)}
        </Text>
        <Text className="font-body text-xs text-muted-foreground" numberOfLines={2}>
          {payer} {isRefund ? EXPENSE_MESSAGES.receivedLabel : EXPENSE_MESSAGES.paidLabel}{" "}
          {formatMoney(expense.total_minor, expense.currency)}
        </Text>
        {context && (
          <Text className="font-body text-xs text-muted-foreground" numberOfLines={1}>
            {context}
          </Text>
        )}
      </View>
      <View className="max-w-[38%] items-end">
        {balance === 0 ? (
          <Text className="text-right font-body text-xs text-muted-foreground">{emptyLabel}</Text>
        ) : (
          <>
            <Text className={cn("text-right font-body text-xs", tone)}>{direction}</Text>
            <Text className={cn("text-right font-body-semibold text-md", tone)}>
              {formatMoney(Math.abs(balance), expense.currency)}
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}
