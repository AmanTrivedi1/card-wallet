import { router } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BALANCE_MESSAGES as balances } from "@/features/split/balances/balances.messages";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { usePaymentHistory } from "@/features/split/settlements/hooks/use-settlements";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import type { Scope } from "@/features/split/settlements/settlements.schemas";
import { receiptTitle } from "@/features/split/settlements/utils/settlements";
import { HistoryList } from "@/features/split/shared/history-list";
import { formatMoney } from "@/features/split/shared/money";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSensitiveScreen } from "@/lib/use-sensitive-screen";

export type PaymentHistoryProps = { scope: Scope };
export function PaymentHistory({ scope }: PaymentHistoryProps) {
  useSensitiveScreen();
  const user = useSplitUser();
  const query = usePaymentHistory(scope);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <HistoryList
        header={
          <View className="px-4 pt-8 pb-4">
            <ExpenseHeading title={messages.prefix} accent={messages.historyAccent} />
          </View>
        }
        query={query}
        items={query.data?.pages.flat() ?? []}
        emptyMessage={messages.none}
        errorMessage={messages.failed}
        moreLabel={messages.more}
        renderItem={(payment) => (
          <View className="mx-4">
            <ExpenseRow
              title={receiptTitle(payment, user?.id)}
              detail={[
                payment.group_name ?? balances.direct,
                formatMoney(payment.amount_minor, payment.currency),
                new Date(payment.created_at).toLocaleDateString(),
                payment.status === "reversed" ? messages.reversed : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              onPress={() =>
                router.navigate({
                  pathname: "/split/settlements/[paymentId]",
                  params: { paymentId: payment.id },
                })
              }
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
