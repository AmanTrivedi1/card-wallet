import { Text, View } from "react-native";
import { PaymentList } from "./payment-list";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { useSimplifyDebts } from "@/features/split/balances/hooks/use-balances";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";

export type SimplifyDebtsProps = { rows: Breakdown[]; close: () => void };
export function SimplifyDebts({ rows, close }: SimplifyDebtsProps) {
  const { previews, isEnabled, canChange, isRefused, toggle, busy, error } = useSimplifyDebts(rows);
  async function save() {
    if (await toggle()) close();
  }
  return (
    <Screen contentClassName="gap-space-lg">
      <ExpenseHeading title={messages.simplify} accent={messages.debts} />
      <Text className="font-body text-muted-foreground">{messages.explain}</Text>
      {previews.map(({ currency, names, original, simpler }) => (
        <View key={currency} className="gap-space-lg">
          <PaymentList title={messages.before} debts={original} names={names} currency={currency} />
          <PaymentList title={messages.after} debts={simpler} names={names} currency={currency} />
        </View>
      ))}
      <Text className="rounded-lg bg-accent/10 p-space-md font-body text-sm text-foreground">
        {canChange ? messages.shared : messages.unchanged}
      </Text>
      {error && <Notice message={error} />}
      {canChange && !isRefused && (
        <Button
          title={isEnabled ? messages.restore : messages.apply}
          loading={busy}
          onPress={() => void save()}
        />
      )}
      <Button variant="link" title={messages.keep} disabled={busy} onPress={close} />
    </Screen>
  );
}
