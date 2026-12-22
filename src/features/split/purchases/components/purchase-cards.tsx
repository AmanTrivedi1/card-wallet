import { router } from "expo-router";
import { CreditCard, FileText, Lock } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FormScreen } from "@/components/ui/form-screen";
import { useCards } from "@/features/cards/hooks/use-cards";
import { getCardTitle } from "@/features/cards/utils/card-format";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { ExpenseRow } from "@/features/split/expenses/components/expense-row";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { PrivacyLine } from "./privacy-line";

export type PurchaseCardsProps = { purchases: CardPurchase[] };

export function PurchaseCards({ purchases }: PurchaseCardsProps) {
  const { data: cards = [] } = useCards();
  const counts = new Map<string, number>();
  for (const { cardId } of purchases) counts.set(cardId, (counts.get(cardId) ?? 0) + 1);
  return (
    <FormScreen sensitive contentClassName="gap-4">
      <ExpenseHeading title={messages.importTitle} accent={messages.purchase} />
      <View className="rounded-xl border border-border bg-card p-4">
        <Text className="font-display text-display-sm text-foreground">{messages.walletTitle}</Text>
        <Text className="mt-1 font-body text-sm text-muted-foreground">{messages.walletHint}</Text>
      </View>
      <View className="rounded-xl border border-border bg-card px-4">
        {cards.map((card) => {
          const count = counts.get(card.id);
          if (!count) return null;
          return (
            <ExpenseRow
              key={card.id}
              title={getCardTitle(card)}
              detail={`•• ${card.lastFour} · ${messages.count(count)}`}
              icon={CreditCard}
              onPress={() =>
                router.navigate({
                  pathname: "/split/purchases/card/[cardId]",
                  params: { cardId: card.id },
                })
              }
            />
          );
        })}
        <ExpenseRow
          title={messages.importPdf}
          detail={messages.importPdfHint}
          icon={FileText}
          onPress={() => router.navigate("/statements/import")}
        />
      </View>
      <PrivacyLine icon={Lock} message={messages.onlyConfirmed} />
      <Button variant="link" title={messages.manual} onPress={() => router.back()} />
    </FormScreen>
  );
}
