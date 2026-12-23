import { Text } from "react-native";
import { ICON_SIZE } from "@/theme/icons";
import { Repeat } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { formatMoney } from "@/features/split/shared/money";
import { CompactRow } from "@/features/split/shared/compact-row";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { formatBillDate } from "@/features/split/recurring/utils/bill-dates";
import type { RecurringBill } from "@/features/split/recurring/recurring.schemas";
import { RECURRING_MESSAGES as messages } from "@/features/split/recurring/recurring.messages";

export type RecurringBillRowProps = {
  bill: RecurringBill;
  hasDivider: boolean;
  onPress: () => void;
};

export function RecurringBillRow({ bill, hasDivider, onPress }: RecurringBillRowProps) {
  const { colors } = useTheme();
  const { split_expenses: entry, split_ledgers: ledger } = bill;
  const Icon = CATEGORIES.find((item) => item.key === entry.category)?.icon ?? Repeat;
  const details = [formatBillDate(bill.next_on), messages.frequencies[bill.frequency]];
  if (ledger.kind === "group") details.push(ledger.name);
  return (
    <CompactRow
      badge={<Icon color={colors.accent} size={ICON_SIZE.md} />}
      title={entry.title}
      detail={details.join(" · ")}
      hasDivider={hasDivider}
      onPress={onPress}
    >
      <Text className="type-row-title text-foreground">
        {formatMoney(entry.total_minor, entry.currency)}
      </Text>
    </CompactRow>
  );
}
