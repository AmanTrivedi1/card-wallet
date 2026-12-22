import { useMutation } from "@tanstack/react-query";
import { Share, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { Notice } from "@/components/ui/notice";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { reminderMessage, type Outstanding } from "@/features/split/settlements/utils/settlements";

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
      contentClassName="gap-4"
      action={{ title: messages.share, loading: share.isPending, onPress: () => share.mutate() }}
    >
      <ExpenseHeading title={messages.send} accent={messages.reminder} />
      <FieldLabel label={messages.to} />
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <Text className="font-body-semibold text-foreground">{payment.name}</Text>
        <Text className="font-body text-foreground">{message}</Text>
      </View>
      {share.isError && <Notice message={messages.shareFailed} />}
      <Button title={messages.cancel} variant="link" onPress={onClose} />
    </FormScreen>
  );
}
