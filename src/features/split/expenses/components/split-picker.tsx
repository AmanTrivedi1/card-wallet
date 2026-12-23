import { useState } from "react";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { ExpenseHeading } from "./expense-heading";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { allocateShares } from "@/features/split/expenses/utils/allocate-shares";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Member, Method, Share, SplitRule } from "@/features/split/expenses/expenses.types";

const METHODS: Method[] = ["equal", "exact", "percent", "shares", "adjust"];
const PLACEHOLDERS: Partial<Record<Method, string>> = { percent: "0%", shares: "0" };
export type SplitPickerProps = {
  members: Member[];
  total: number;
  currency: Currency;
  rule: SplitRule;
  onApply: (rule: SplitRule, shares: Share[]) => void;
  defaults?: boolean;
  busy?: boolean;
  error?: string;
  stale?: boolean;
  readOnly?: boolean;
};
export function SplitPicker({
  members,
  total,
  currency,
  rule,
  onApply,
  defaults,
  busy,
  error,
  stale,
  readOnly,
}: SplitPickerProps) {
  const [method, setMethod] = useState(rule.method);
  const [inputs, setInputs] = useState<Partial<Record<Method, Record<string, string>>>>({
    [rule.method]: rule.values,
  });
  const values = inputs[method] ?? {};
  const segments = METHODS.filter(
    (value) => !defaults || (value !== "exact" && value !== "adjust"),
  ).map((value) => ({ value, label: messages.methods[value] }));
  const result = allocateShares(
    total,
    currency,
    members.map((member) => member.id),
    { method, values },
  );
  const remaining = result.remaining ?? 0;
  const difference =
    method === "percent"
      ? Math.abs(remaining) / 100 + "%"
      : formatMoney(Math.abs(remaining), currency);
  const invalid = result.error;
  const hint = remaining
    ? difference + " " + (remaining < 0 ? messages.excess : messages.left)
    : invalid;
  function apply() {
    if (result.shares) onApply({ method, values }, result.shares);
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: defaults ? messages.defaultAction : messages.apply,
        disabled: !!invalid,
        loading: busy,
        onPress: apply,
      }}
      actionHint={error || hint ? <Notice message={error || hint || ""} /> : null}
    >
      <ExpenseHeading
        title={defaults ? messages.defaultTitle : messages.split}
        accent={defaults ? messages.splitTitle : messages.expense}
      />
      {defaults && (
        <Text className="font-body text-sm text-muted-foreground">{messages.defaultHint}</Text>
      )}
      {stale && <Notice message={messages.defaultWarning} />}
      <Text
        className="text-center font-display text-display-md text-foreground"
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {formatMoney(total, currency)}
      </Text>
      <SegmentedControl
        segments={segments}
        value={method}
        onChange={(value) => {
          if (!busy && !readOnly) setMethod(value);
        }}
      />
      <Text className="font-body text-sm text-muted-foreground">{messages.hints[method]}</Text>
      <View className="rounded-xl border border-border bg-card px-card">
        {members.map((member, index) => {
          const share = result.shares?.[index];
          const amount = share ? formatMoney(share.paise, currency) : "";
          if (method === "equal")
            return <ExpenseRow key={member.id} title={member.name} detail={amount} />;
          return (
            <View
              key={member.id}
              className="flex-row items-center gap-space-xs border-b border-border py-space-xs"
            >
              <View className="flex-1">
                <Text className="font-body-semibold text-md text-foreground">{member.name}</Text>
                {!!amount && (
                  <Text className="font-body text-sm text-muted-foreground">{amount}</Text>
                )}
              </View>
              <Input
                className="w-1/2 text-right"
                editable={!busy && !readOnly}
                accessibilityLabel={messages.labels[method] + " · " + member.name}
                keyboardType={method === "shares" ? "number-pad" : "decimal-pad"}
                placeholder={PLACEHOLDERS[method] ?? formatMoney(0, currency)}
                value={values[member.id] ?? ""}
                onChangeText={(value) =>
                  setInputs((current) => ({
                    ...current,
                    [method]: { ...current[method], [member.id]: value },
                  }))
                }
              />
            </View>
          );
        })}
      </View>
      {result.shares && (
        <Text
          accessibilityLiveRegion="polite"
          className="rounded-lg bg-accent/10 p-space-md font-body text-sm text-foreground"
        >
          {formatMoney(total, currency)} {messages.allocated} · {formatMoney(0, currency)}{" "}
          {messages.left}
        </Text>
      )}
    </FormScreen>
  );
}
