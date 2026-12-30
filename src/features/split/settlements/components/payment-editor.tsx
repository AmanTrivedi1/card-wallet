import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { PaymentReminder } from "./payment-reminder";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { LeaveSheet } from "@/features/split/shared/leave-sheet";
import { StepTransition } from "@/components/ui/step-transition";
import { Banknote, Landmark, Smartphone } from "lucide-react-native";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { methodSchema } from "@/features/split/settlements/settlements.schemas";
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
        <ScreenHeader back="/split" title={messages.record} accent={messages.payment} />
        <Notice className="mt-space-md" message={messages.rejections.changed} />
      </FormScreen>
    );
  return (
    <StepTransition step={editor.isReminding ? 1 : 0}>
      {editor.isReminding ? (
        <PaymentReminder payment={payment} onClose={() => editor.setIsReminding(false)} />
      ) : (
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
          <ScreenHeader
            back="/split"
            title={preview ? messages.review : messages.record}
            accent={messages.payment}
          />
          <Card className="gap-space-xs">
            <FieldLabel label={paymentDirection(payment)} />
            <Text className="type-amount text-foreground">
              {formatMoney(editor.amount, payment.currency)}
            </Text>
            <Text className="type-description text-muted-foreground">
              {payment.groupName ?? balances.direct} ·{" "}
              {preview ? messages.methods[preview.method] : messages.partial}
            </Text>
          </Card>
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
                  <Card variant="list">
                    {methodSchema.options.map((method) => (
                      <ExpenseRow
                        key={method}
                        title={messages.methods[method]}
                        icon={icons[method]}
                        selected={field.value === method}
                        onPress={() => field.onChange(method)}
                      />
                    ))}
                  </Card>
                )}
              />
            </>
          )}
          <Text className="rounded-md bg-accent/10 p-space-md type-description text-foreground">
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
          <LeaveSheet sheet={editor.leaveSheet} message={messages.leaveHint} />
        </FormScreen>
      )}
    </StepTransition>
  );
}
