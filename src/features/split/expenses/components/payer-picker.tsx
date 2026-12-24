import { useState } from "react";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Currency } from "@/features/split/shared/currencies";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { checkPayments } from "@/features/split/expenses/utils/payments";
import { PAYER_MODES } from "@/features/split/expenses/expenses.constants";
import type { Member, Payers } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type PayerPickerProps = {
  members: Member[];
  payers: Payers;
  total: number;
  currency: Currency;
  userId: string;
  onApply: (value: Payers) => void;
};
export function PayerPicker({
  members,
  payers,
  total,
  currency,
  userId,
  onApply,
}: PayerPickerProps) {
  const [mode, setMode] = useState(payers.mode);
  const [id, setId] = useState(payers.mode === "single" ? payers.id : userId);
  const [amounts, setAmounts] = useState<Record<string, string>>(() =>
    payers.mode === "multiple"
      ? Object.fromEntries(members.map((member) => [member.id, payers.amounts[member.id] ?? ""]))
      : {},
  );
  const selection: Payers = mode === "single" ? { mode, id } : { mode, amounts };
  const { error, paid, remaining } = checkPayments(
    total,
    currency,
    selection,
    members.map((member) => member.id),
  );
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{ title: messages.usePayers, disabled: !!error, onPress: () => onApply(selection) }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader back="/split" title={messages.paid} accent={messages.by} />
      <View className="items-center">
        <Text className="type-description text-muted-foreground">{messages.amount}</Text>
        <Text adjustsFontSizeToFit numberOfLines={1} className="type-amount text-foreground">
          {formatMoney(total, currency)}
        </Text>
      </View>
      <SegmentedControl segments={PAYER_MODES} value={mode} onChange={setMode} />
      <Card variant="list">
        {members.map((member) =>
          mode === "single" ? (
            <ExpenseRow
              key={member.id}
              title={member.name}
              selected={id === member.id}
              onPress={() => setId(member.id)}
            />
          ) : (
            <View
              key={member.id}
              className="flex-row items-center gap-space-xs border-b border-border py-space-xs"
            >
              <Text className="flex-1 type-row-title text-foreground">{member.name}</Text>
              <Input
                accessibilityLabel={messages.payers + " " + member.name + " · " + currency}
                keyboardType="decimal-pad"
                placeholder={formatMoney(0, currency)}
                className="w-1/2 text-right"
                value={amounts[member.id] ?? ""}
                onChangeText={(value) =>
                  setAmounts((current) => ({ ...current, [member.id]: value }))
                }
              />
            </View>
          ),
        )}
      </Card>
      {mode === "single" ? (
        <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
          {messages.payerHint}
        </Text>
      ) : (
        remaining !== undefined &&
        paid !== undefined && (
          <Text
            accessibilityLiveRegion="polite"
            className="rounded-lg bg-accent/10 p-space-md type-description text-foreground"
          >
            {formatMoney(paid, currency)} {messages.paidLabel} ·{" "}
            {formatMoney(Math.abs(remaining), currency)}{" "}
            {remaining < 0 ? messages.over : messages.remaining}
          </Text>
        )
      )}
    </FormScreen>
  );
}
