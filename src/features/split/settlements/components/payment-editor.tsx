import { Text, View } from "react-native";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PaymentReminder } from "./payment-reminder";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { Banknote, Landmark, Smartphone } from "lucide-react-native";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { methodSchema } from "@/features/split/settlements/settlements.schemas";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { usePaymentEditor } from "@/features/split/settlements/hooks/use-settlements";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { paymentDirection, type Outstanding } from "@/features/split/settlements/utils/settlements";

const icons = { cash: Banknote, bank: Landmark, app: Smartphone };
export type PaymentEditorProps = { current?: Outstanding; onSaved: (id: string) => void };
export function PaymentEditor({ current, onSaved }: PaymentEditorProps) {
  const { payment, preview, control, busy, uncertain, error, ...editor } = usePaymentEditor(
    current,
    onSaved,
  );
  if (!payment)
    return (
      <FormScreen sensitive>
        <ExpenseHeading title={messages.record} accent={messages.payment} />
        <Notice className="mt-space-lg" message={messages.rejections.changed} />
      </FormScreen>
    );
  if (editor.isReminding)
    return <PaymentReminder payment={payment} onClose={() => editor.setIsReminding(false)} />;
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={
        preview
          ? {
              title: uncertain ? balances.retry : messages.confirm,
              loading: busy,
              onPress: editor.confirm,
            }
          : { title: messages.preview, onPress: editor.review }
      }
    >
      <ExpenseHeading
        title={preview ? messages.review : messages.record}
        accent={messages.payment}
      />
      <View className="gap-space-xs rounded-xl border border-border bg-card p-card">
        <FieldLabel label={paymentDirection(payment)} />
        <Text className="font-display text-display-md text-foreground">
          {formatMoney(editor.amount, payment.currency)}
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
              <View className="gap-space-xs">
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
              <View className="rounded-xl border border-border bg-card px-card">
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
      <Text className="rounded-md bg-accent/10 p-space-md font-body text-sm text-foreground">
        {messages.note}
      </Text>
      {error && <Notice message={error} />}
      {preview && !uncertain && (
        <Button disabled={busy} variant="link" title={messages.edit} onPress={editor.edit} />
      )}
      {!preview && payment.amount > 0 && (
        <Button
          variant="link"
          title={messages.remind}
          onPress={() => editor.setIsReminding(true)}
        />
      )}
    </FormScreen>
  );
}
