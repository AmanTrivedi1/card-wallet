import { ListFilter } from "lucide-react-native";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FieldLabel } from "@/components/ui/field-label";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import { useCards } from "@/features/cards/hooks/use-cards";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { formatStatementDate } from "@/features/statements/utils/statement-date";
import { PrivacyLine } from "./privacy-line";
import { PurchaseRow } from "./purchase-row";

export type PurchaseListProps = { cardId: unknown; purchases: CardPurchase[] };

export function PurchaseList({ cardId, purchases }: PurchaseListProps) {
  const { data: cards } = useCards();
  const card = cards?.find((item) => item.id === cardId);
  const onCard = purchases.filter((purchase) => purchase.cardId === cardId);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScreenCaptureGuard />
      <FlatList
        data={onCard}
        keyExtractor={(purchase) => purchase.source}
        contentContainerClassName="px-6 pt-8 pb-5"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View className="gap-4">
            <ExpenseHeading title={messages.card} accent={messages.purchases} />
            {card && (
              <Text className="font-body text-sm text-muted-foreground">{getCardLabel(card)}</Text>
            )}
            <PrivacyLine icon={ListFilter} message={messages.excluded} />
          </View>
        }
        ListEmptyComponent={
          <Text className="mt-6 font-body text-sm text-muted-foreground">
            {messages.noPurchases}
          </Text>
        }
        renderItem={({ item, index }) => (
          <>
            {item.date !== onCard[index - 1]?.date && (
              <FieldLabel className="mt-5" label={formatStatementDate(item.date)} />
            )}
            <PurchaseRow purchase={item} />
          </>
        )}
      />
    </SafeAreaView>
  );
}
