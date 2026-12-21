import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import type { Debt } from "@/features/split/balances/balances.schemas";
import { money } from "@/features/split/balances/utils/format-balance";

export type PaymentListProps = {
  title: string;
  debts: Debt[];
  names: Map<string, string>;
  currency: string;
};
export function PaymentList({ title, debts, names, currency }: PaymentListProps) {
  return (
    <View className="gap-2">
      <FieldLabel label={title} hint={String(debts.length)} />
      <View className="gap-4 rounded-xl border border-border bg-card p-4">
        {!debts.length && (
          <Text className="font-body text-muted-foreground">{messages.noPayments}</Text>
        )}
        {debts.map(({ from, to, amount }) => (
          <View key={from + to} className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="shrink font-body-semibold text-foreground">
              {names.get(from)} → {names.get(to)}
            </Text>
            <Text className="font-body-semibold text-foreground">{money(amount, currency)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
