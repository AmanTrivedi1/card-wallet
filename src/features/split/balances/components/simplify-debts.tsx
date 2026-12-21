import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { BALANCE_MESSAGES as messages } from "@/features/split/balances/balances.messages";
import { setSimplification } from "@/features/split/balances/services/balances.service";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import { simplifyDebts } from "@/features/split/balances/utils/simplify-debts";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Group } from "@/features/split/groups/groups.schemas";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { PaymentList } from "./payment-list";

export type SimplifyDebtsProps = { rows: Breakdown[]; group: Group; close: () => void };
export function SimplifyDebts({ rows, group, close }: SimplifyDebtsProps) {
  const user = useSplitUser();
  const { run, busy, failed } = useSplitAction();
  const [conflict, setConflict] = useState(false);
  const ledger = rows[0].ledger;
  const enabled = ledger.simplify_debts;
  const previews = rows.map(({ ledger }) => ({
    currency: ledger.currency,
    names: new Map(
      ledger.members.map((m) => [m.id, m.id === user?.id ? GROUP_MESSAGES.you : m.name]),
    ),
    original: ledger.debts,
    simpler: simplifyDebts(ledger.debts),
  }));
  const fewer = previews.some((p) => p.simpler.length < p.original.length);
  const canChange = group.creatorId === user?.id && (enabled || fewer);
  async function save() {
    const result = await run((id, signal) => setSimplification(id, signal, ledger, !enabled));
    if (result === "saved") close();
    if (result === "conflict") setConflict(true);
  }
  return (
    <Screen contentClassName="gap-5">
      <ExpenseHeading title={messages.simplify} accent={messages.debts} />
      <Text className="font-body text-muted-foreground">{messages.explain}</Text>
      {previews.map(({ currency, names, original, simpler }) => (
        <View key={currency} className="gap-5">
          <PaymentList title={messages.before} debts={original} names={names} currency={currency} />
          <PaymentList title={messages.after} debts={simpler} names={names} currency={currency} />
        </View>
      ))}
      <Text className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground">
        {fewer || enabled ? messages.shared : messages.unchanged}
      </Text>
      {failed && <Notice message={GROUP_MESSAGES.saveError} />}
      {conflict && <Notice message={GROUP_MESSAGES.conflict} />}
      {canChange && !conflict && (
        <Button
          title={enabled ? messages.restore : messages.apply}
          loading={busy}
          onPress={() => void save()}
        />
      )}
      <Button variant="link" title={messages.keep} disabled={busy} onPress={close} />
    </Screen>
  );
}
