import { router } from "expo-router";
import { Text, View } from "react-native";
import { PrivacyLine } from "./privacy-line";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { useCards } from "@/features/cards/hooks/use-cards";
import { formatMoney } from "@/features/split/shared/money";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { formatStatementDate } from "@/features/statements/utils/statement-date";
import { toPurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";

export type PurchaseDetailsProps = { purchase: CardPurchase };

export function PurchaseDetails({ purchase }: PurchaseDetailsProps) {
  const { data: cards } = useCards();
  const card = cards?.find((item) => item.id === purchase.cardId);
  const { values, category } = toPurchaseDraft(purchase);
  const amount = formatMoney(purchase.amountPaise, "INR");
  const sharedDetails = [
    { label: messages.description, value: values.title },
    { label: messages.amount, value: amount },
    { label: messages.date, value: formatStatementDate(values.date) },
    { label: messages.category, value: EXPENSE_MESSAGES.categories[category] },
  ];
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: messages.splitAction,
        onPress: () =>
          router.navigate({
            pathname: "/split/expenses/choose",
            params: { purchase: purchase.source },
          }),
      }}
    >
      <ExpenseHeading title={messages.card} accent={messages.purchase} />
      <View className="rounded-xl border border-border bg-card p-card">
        <FieldLabel label={purchase.name} />
        <Text className="mt-space-2xs font-display text-display-md text-foreground">{amount}</Text>
        {card && (
          <Text className="font-body text-sm text-muted-foreground">{getCardLabel(card)}</Text>
        )}
      </View>
      <FieldLabel label={messages.shareTitle} />
      <View className="rounded-xl border border-border bg-card px-card">
        {sharedDetails.map(({ label, value }) => (
          <View
            key={label}
            accessible
            className="min-h-touch flex-row items-center justify-between gap-space-md border-b border-border py-space-sm"
          >
            <Text className="font-body-semibold text-md text-foreground">{label}</Text>
            <Text className="flex-1 text-right font-body text-md text-foreground">{value}</Text>
          </View>
        ))}
      </View>
      <Text className="font-body text-sm text-muted-foreground">{messages.editHint}</Text>
      <PrivacyLine icon={ShieldCheck} message={messages.privacy} />
      <Button variant="link" title={messages.keepPrivate} onPress={() => router.back()} />
    </FormScreen>
  );
}
