import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field-label";
import { formatMoney } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import type { Debt } from "@/features/split/balances/balances.schemas";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type PaymentListProps = {
  title: string;
  debts: Debt[];
  names: Map<string, string>;
  currency: Currency;
};
export function PaymentList({ title, debts, names, currency }: PaymentListProps) {
  return (
    <View className="gap-space-xs">
      <FieldLabel label={title} hint={String(debts.length)} />
      <Card className="gap-space-md">
        {!debts.length && (
          <Text className="type-description text-muted-foreground">{messages.noPayments}</Text>
        )}
        {debts.map(({ from, to, amount }) => (
          <View
            key={from + to}
            className="flex-row flex-wrap items-center justify-between gap-space-xs"
          >
            <Text className="shrink type-strong text-foreground">
              {names.get(from)} → {names.get(to)}
            </Text>
            <Text className="type-strong text-foreground">{formatMoney(amount, currency)}</Text>
          </View>
        ))}
      </Card>
    </View>
  );
}
