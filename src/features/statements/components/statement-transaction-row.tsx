import {
  CalendarClock,
  CircleHelp,
  Gift,
  Landmark,
  Percent,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Undo2,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { Text, View } from "react-native";
import { TRANSACTION_KIND_LABELS } from "@/features/statements/statements.messages";
import type { StatementTransaction, TransactionKind } from "@/features/statements/statements.types";
import { formatPaise } from "@/features/statements/utils/money";
import { toLocalDate } from "@/features/statements/utils/statement-date";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";
import { formatDayMonth } from "@/utils/date";

const KIND_ICONS: Record<TransactionKind, LucideIcon> = {
  purchase: ShoppingBag,
  refund: Undo2,
  payment: Wallet,
  fee: Receipt,
  emi: CalendarClock,
  cashback: Gift,
  interest: Percent,
  tax: Landmark,
  reversal: RotateCcw,
  unknown: CircleHelp,
};

export type StatementTransactionRowProps = {
  transaction: StatementTransaction;
  className?: string;
};

export function StatementTransactionRow({ transaction, className }: StatementTransactionRowProps) {
  const { colors } = useTheme();
  const Icon = KIND_ICONS[transaction.kind];
  const isCredit = transaction.direction === "credit";
  const date = formatDayMonth(toLocalDate(transaction.date));
  const detail =
    transaction.kind === "purchase"
      ? date
      : `${date} · ${TRANSACTION_KIND_LABELS[transaction.kind]}`;
  const amount = `${isCredit ? "+" : ""}${formatPaise(transaction.amountPaise)}`;

  return (
    <View
      accessible
      accessibilityLabel={`${transaction.description}, ${detail}, ${amount}`}
      className={cn(
        "flex-row items-center gap-4 rounded-xl border border-border bg-card p-4",
        className,
      )}
    >
      <View className="size-11 items-center justify-center rounded-lg border border-border bg-background">
        <Icon color={colors.accent} size={20} strokeWidth={1.8} />
      </View>
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-base text-foreground">
          {transaction.description}
        </Text>
        <Text className="mt-0.5 font-body text-caption text-muted-foreground">{detail}</Text>
      </View>
      <Text
        className={
          isCredit
            ? "font-body-semibold text-base text-success"
            : "font-body-semibold text-base text-foreground"
        }
      >
        {amount}
      </Text>
    </View>
  );
}
