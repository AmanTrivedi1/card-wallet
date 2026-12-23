import { View } from "react-native";
import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { StatusBadge } from "@/components/ui/status-badge";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type PaymentReceiptProps = { paymentId: string; onDone: () => void };
export function PaymentReceipt({ paymentId, onDone }: PaymentReceiptProps) {
  return (
    <FormScreen sensitive action={{ title: messages.return, onPress: onDone }}>
      <ScreenHeader back="/split" title={messages.prefix} accent={messages.recorded} />
      <View className="mt-space-4xl gap-space-md">
        <StatusBadge icon={Check} title={messages.saved} message={messages.receipt} />
        <Button
          variant="link"
          title={messages.view}
          onPress={() =>
            router.navigate({ pathname: "/split/settlements/[paymentId]", params: { paymentId } })
          }
        />
      </View>
    </FormScreen>
  );
}
