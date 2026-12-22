import { zodResolver } from "@hookform/resolvers/zod";
import { router, usePreventRemove } from "expo-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert, Keyboard, Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  refundFormSchema,
  type Expense,
  type RefundFormValues,
} from "@/features/split/expenses/expenses.schemas";
import type { Member, Payment, RefundDraft } from "@/features/split/expenses/expenses.types";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { recordRefund } from "@/features/split/expenses/services/expenses.service";
import { allocateRefund } from "@/features/split/expenses/utils/refunds";
import { toTripDate } from "@/features/split/groups/utils/trip-date";
import { SETTLEMENT_MESSAGES } from "@/features/split/settlements/settlements.messages";
import { formatMoney, parseAmount } from "@/features/split/shared/money";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";

export type RefundFormProps = { original: Expense; members: Member[]; remaining: Payment[] };
export function RefundForm({ original, members, remaining }: RefundFormProps) {
  const { currency } = original;
  const limit = remaining.reduce((sum, share) => sum + share.paise, 0);
  const { save, saving, uncertain, error } = useSaveEntry(recordRefund);
  const [receiverId, setReceiverId] = useState(original.split_expense_payers[0]?.member_id);
  const [sent, setSent] = useState<RefundDraft | null>(null);
  const [leaving, setLeaving] = useState(false);
  const { control, handleSubmit } = useForm<RefundFormValues>({
    resolver: zodResolver(refundFormSchema(limit, currency)),
    defaultValues: { amount: "" },
  });
  const typed = parseAmount(useWatch({ control, name: "amount" }), currency, limit) ?? 0;
  const isLocked = saving || uncertain;
  const shares = (isLocked && sent?.shares) || allocateRefund(typed, remaining);

  const allowLeaving = usePreventRemove(!leaving && isLocked, ({ repeat }) => {
    if (saving) return;
    Alert.alert(SETTLEMENT_MESSAGES.leaveTitle, messages.refundLeaveHint, [
      { text: SETTLEMENT_MESSAGES.stay, style: "cancel" },
      {
        text: SETTLEMENT_MESSAGES.leave,
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });

  async function send(draft: RefundDraft) {
    Keyboard.dismiss();
    setSent(draft);
    if (!(await save(draft))) return;
    allowLeaving();
    router.dismissTo({
      pathname: "/split/expenses/[expenseId]",
      params: { expenseId: original.id },
    });
  }
  const submit = handleSubmit(async ({ amount }) => {
    if (!receiverId) return;
    await send({
      expenseId: original.id,
      receiverId,
      date: toTripDate(new Date()),
      shares: allocateRefund(parseAmount(amount, currency, limit) ?? 0, remaining),
    });
  });

  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{
        title: uncertain ? messages.retry : messages.recordRefund,
        loading: saving,
        onPress: () => void (uncertain && sent ? send(sent) : submit()),
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ExpenseHeading title={messages.refundTitle} accent={messages.refundAccent} />
      <FieldLabel label={messages.original} />
      <View className="rounded-xl border border-border bg-card px-4">
        <ExpenseRow
          title={original.title}
          detail={formatMoney(original.total_minor, currency) + " · " + original.occurred_on}
        />
      </View>
      <FormField control={control} name="amount" label={messages.refunded}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.refunded}
            editable={!isLocked}
            keyboardType="decimal-pad"
            placeholder={formatMoney(0, currency)}
          />
        )}
      </FormField>
      <Text className="font-body text-sm text-muted-foreground">
        {formatMoney(limit, currency)} {messages.remainingRefund}
      </Text>
      <FieldLabel label={messages.receiver} />
      <View className="rounded-xl border border-border bg-card px-4">
        {members.map((member) => (
          <ExpenseRow
            key={member.id}
            title={member.name}
            selected={member.id === receiverId}
            onPress={() => {
              if (!isLocked) setReceiverId(member.id);
            }}
          />
        ))}
      </View>
      {shares.length > 0 && (
        <>
          <FieldLabel label={messages.shareCuts} />
          <View className="rounded-xl border border-border bg-card px-4">
            {shares.map((share) => (
              <ExpenseRow
                key={share.id}
                title={members.find((member) => member.id === share.id)?.name ?? messages.stale}
                detail={formatMoney(share.paise, currency)}
              />
            ))}
          </View>
        </>
      )}
      <Text className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground">
        {messages.refundNote}
      </Text>
    </FormScreen>
  );
}
