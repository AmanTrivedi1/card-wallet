import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Share, Text, View } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { reminderMessage, type Outstanding } from "@/features/split/settlements/utils/settlements";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type PaymentReminderProps = { payment: Outstanding; onClose: () => void };
export function PaymentReminder({ payment, onClose }: PaymentReminderProps) {
  const message = reminderMessage(payment);
  const share = useMutation({
    mutationFn: () => Share.share({ message }),
    networkMode: "always",
  });
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{ title: messages.share, loading: share.isPending, onPress: () => share.mutate() }}
    >
      <ExpenseHeading title={messages.send} accent={messages.reminder} />
      <FieldLabel label={messages.to} />
      <View className="gap-space-sm rounded-xl border border-border bg-card p-card">
        <Text className="font-body-semibold text-foreground">{payment.name}</Text>
        <Text className="font-body text-foreground">{message}</Text>
      </View>
      {share.isError && <Notice message={messages.shareFailed} />}
      <Button title={messages.cancel} variant="link" onPress={onClose} />
    </FormScreen>
  );
}
