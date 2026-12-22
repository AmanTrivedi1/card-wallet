import { zodResolver } from "@hookform/resolvers/zod";
import { randomUUID } from "expo-crypto";
import { usePreventRemove } from "expo-router";
import { Banknote, Landmark, Smartphone } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Keyboard, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { money } from "@/features/split/balances/utils/format-balance";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { toAmountInput } from "@/features/split/expenses/utils/payments";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { usePaymentAction } from "@/features/split/settlements/hooks/use-settlements";
import {
  recordPayment,
  type PaymentEntry,
} from "@/features/split/settlements/services/settlements.service";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import {
  methodSchema,
  type ReviewedPayment,
  paymentForm,
  type PaymentForm,
} from "@/features/split/settlements/settlements.schemas";
import type { Outstanding } from "@/features/split/settlements/utils/settlements";
import { PaymentReminder } from "./payment-reminder";

const icons = { cash: Banknote, bank: Landmark, app: Smartphone };
export type PaymentEditorProps = { current?: Outstanding; onSaved: (id: string) => void };
export function PaymentEditor({ current, onSaved }: PaymentEditorProps) {
  // Freeze the reviewed balance through Realtime refreshes and uncertain retries.
  const [payment] = useState(current);
  const [preview, setPreview] = useState<PaymentEntry | null>(null);
  const [reminder, setReminder] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { submit, busy, uncertain, rejection, error, clearRejection } = usePaymentAction();
  const max = Math.abs(payment?.amount ?? 0);
  const { control, handleSubmit } = useForm<PaymentForm, unknown, ReviewedPayment>({
    resolver: zodResolver(paymentForm(max)),
    defaultValues: {
      amount: toAmountInput(max),
      method: "cash",
    },
  });
  const changed =
    !current ||
    current.revision !== payment?.revision ||
    current.amount !== payment?.amount ||
    rejection === "changed";
  const mustReview = !payment || (changed && !busy && !uncertain);

  function editPayment() {
    clearRejection();
    setPreview(null);
  }

  usePreventRemove(!leaving && !mustReview && (reminder || !!preview), ({ repeat }) => {
    if (busy) return;
    if (reminder) {
      setReminder(false);
      return;
    }
    if (!uncertain) {
      editPayment();
      return;
    }
    Alert.alert(messages.leaveTitle, messages.leaveHint, [
      { text: messages.stay, style: "cancel" },
      {
        text: messages.leave,
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });

  if (mustReview)
    return (
      <FormScreen sensitive>
        <ExpenseHeading title={messages.record} accent={messages.payment} />
        <Notice className="mt-5" message={messages.rejections.changed} />
      </FormScreen>
    );
  if (reminder) return <PaymentReminder payment={payment} onClose={() => setReminder(false)} />;
  const direction =
    payment.amount < 0 ? [GROUP_MESSAGES.you, payment.name] : [payment.name, GROUP_MESSAGES.you];
  const review = handleSubmit((values) => {
    Keyboard.dismiss();
    setPreview({ payment, ...values, requestId: randomUUID() });
  });
  async function confirm() {
    if (!preview) return;
    const id = await submit((userId, signal) => recordPayment(userId, preview, signal));
    if (id) onSaved(id);
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={
        preview
          ? {
              title: uncertain ? balances.retry : messages.confirm,
              loading: busy,
              onPress: confirm,
            }
          : { title: messages.preview, onPress: review }
      }
    >
      <ExpenseHeading
        title={preview ? messages.review : messages.record}
        accent={messages.payment}
      />
      <View className="gap-2 rounded-xl border border-border bg-card p-4">
        <FieldLabel label={direction.join(" → ")} />
        <Text className="font-display text-display-md text-foreground">
          {money(preview?.amount ?? max, payment.currency)}
        </Text>
        <Text className="font-body text-muted-foreground">
          {payment.groupName ?? balances.direct} ·{" "}
          {preview ? messages.methods[preview.method] : messages.partial}
        </Text>
      </View>
      {!preview && (
        <>
          <FieldLabel label={messages.amount} />
          <Controller
            control={control}
            name="amount"
            render={({ field, fieldState }) => (
              <View className="gap-2">
                <Input
                  accessibilityLabel={messages.amount}
                  keyboardType="decimal-pad"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
                {fieldState.error && <Notice message={messages.invalid} />}
              </View>
            )}
          />
          <Controller
            control={control}
            name="method"
            render={({ field }) => (
              <View className="rounded-xl border border-border bg-card px-4">
                {methodSchema.options.map((method) => (
                  <ExpenseRow
                    key={method}
                    title={messages.methods[method]}
                    icon={icons[method]}
                    selected={field.value === method}
                    onPress={() => field.onChange(method)}
                  />
                ))}
              </View>
            )}
          />
        </>
      )}
      <Text className="rounded-md bg-accent/10 p-4 font-body text-sm text-foreground">
        {messages.note}
      </Text>
      {error && <Notice message={error} />}
      {preview && !uncertain && (
        <Button disabled={busy} variant="link" title={messages.edit} onPress={editPayment} />
      )}
      {!preview && payment.amount > 0 && (
        <Button variant="link" title={messages.remind} onPress={() => setReminder(true)} />
      )}
    </FormScreen>
  );
}
