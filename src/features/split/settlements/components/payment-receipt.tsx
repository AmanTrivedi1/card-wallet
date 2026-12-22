import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import { useTheme } from "@/theme/use-theme";

export type PaymentReceiptProps = { paymentId: string; onDone: () => void };
export function PaymentReceipt({ paymentId, onDone }: PaymentReceiptProps) {
  const { colors } = useTheme();
  return (
    <FormScreen sensitive action={{ title: messages.return, onPress: onDone }}>
      <ExpenseHeading title={messages.prefix} accent={messages.recorded} />
      <View className="mt-10 items-center gap-4">
        <View className="size-24 items-center justify-center rounded-full border border-accent bg-accent/10">
          <Check size={44} color={colors.accent} />
        </View>
        <Text className="font-display text-display-sm text-foreground">{messages.saved}</Text>
        <Text className="text-center font-body text-muted-foreground">{messages.receipt}</Text>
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
