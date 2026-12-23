import { router } from "expo-router";
import { Text, View } from "react-native";
import { Copy } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import type { SharedPurchase } from "@/features/split/purchases/purchases.schemas";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type PurchaseSharedProps = { shared: SharedPurchase };

export function PurchaseShared({ shared }: PurchaseSharedProps) {
  const { colors } = useTheme();
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-lg"
      action={
        shared.can_open
          ? {
              title: messages.view,
              onPress: () =>
                router.navigate({
                  pathname: "/split/expenses/[expenseId]",
                  params: { expenseId: shared.expense_id },
                }),
            }
          : undefined
      }
    >
      <ExpenseHeading title={messages.already} accent={messages.shared} />
      <View className="items-center gap-space-md py-space-md">
        <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
          <Copy color={colors.accent} size={32} strokeWidth={1.8} />
        </View>
        <Text className="text-center font-body text-md text-muted-foreground">
          {shared.can_open ? messages.linked : messages.left}
        </Text>
      </View>
      <View className="flex-row items-center gap-space-md rounded-xl border border-border bg-card p-card">
        <View className="flex-1">
          <Text className="font-body-semibold text-md text-foreground">{shared.title}</Text>
          {shared.group_name && (
            <Text className="font-body text-sm text-muted-foreground">{shared.group_name}</Text>
          )}
        </View>
        <View className="items-end">
          <Text className="font-body text-xs text-muted-foreground">{messages.yourShare}</Text>
          <Text className="font-body-semibold text-md text-foreground">
            {formatMoney(shared.share_minor, shared.currency)}
          </Text>
        </View>
      </View>
      <Button variant="link" title={messages.back} onPress={() => router.back()} />
    </FormScreen>
  );
}
