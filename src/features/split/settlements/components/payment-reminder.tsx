import { Share, Text } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useMutation } from "@tanstack/react-query";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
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
      <ScreenHeader back="/split" title={messages.send} accent={messages.reminder} />
      <FieldLabel label={messages.to} />
      <Card className="gap-space-sm">
        <Text className="type-strong text-foreground">{payment.name}</Text>
        <Text className="type-description text-foreground">{message}</Text>
      </Card>
      {share.isError && <Notice message={messages.shareFailed} />}
      <Button title={messages.cancel} variant="link" onPress={onClose} />
    </FormScreen>
  );
}
