import { useState } from "react";
import { Text, View } from "react-native";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { PAYER_MODES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Member, Payers } from "@/features/split/expenses/expenses.types";
import { checkPayments, formatAmount } from "@/features/split/expenses/utils/payments";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";

export type PayerPickerProps = {
  members: Member[];
  payers: Payers;
  total: number;
  userId: string;
  onApply: (value: Payers) => void;
};
export function PayerPicker({ members, payers, total, userId, onApply }: PayerPickerProps) {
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
    selection,
    members.map((member) => member.id),
  );
  return (
    <FormScreen
      sensitive
      contentClassName="gap-5"
      action={{ title: messages.usePayers, disabled: !!error, onPress: () => onApply(selection) }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading title={messages.paid} accent={messages.by} />
      <View className="items-center">
        <Text className="font-body text-sm text-muted-foreground">{messages.amount}</Text>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          className="font-display text-display-md text-foreground"
        >
          {formatAmount(total)}
        </Text>
      </View>
      <SegmentedControl segments={PAYER_MODES} value={mode} onChange={setMode} />
      <View className="rounded-xl border border-border bg-card px-4">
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
              className="flex-row items-center gap-2 border-b border-border py-2"
            >
              <Text className="flex-1 font-body-semibold text-md text-foreground">
                {member.name}
              </Text>
              <Input
                accessibilityLabel={messages.payers + " " + member.name + " · INR"}
                keyboardType="decimal-pad"
                placeholder="₹0"
                className="w-1/2 text-right"
                value={amounts[member.id] ?? ""}
                onChangeText={(value) =>
                  setAmounts((current) => ({ ...current, [member.id]: value }))
                }
              />
            </View>
          ),
        )}
      </View>
      {mode === "single" ? (
        <Text className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground">
          {messages.payerHint}
        </Text>
      ) : (
        remaining !== undefined &&
        paid !== undefined && (
          <Text
            accessibilityLiveRegion="polite"
            className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground"
          >
            {formatAmount(paid)} {messages.paidLabel} · {formatAmount(Math.abs(remaining))}{" "}
            {remaining < 0 ? messages.over : messages.remaining}
          </Text>
        )
      )}
    </FormScreen>
  );
}
