import { router } from "expo-router";
import { PrivacyLine } from "./privacy-line";
import { PurchaseRow } from "./purchase-row";
import { Button } from "@/components/ui/button";
import { ListFilter } from "lucide-react-native";
import { FlatList, Text, View } from "react-native";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { useCards } from "@/features/cards/hooks/use-cards";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRowsAfterSlide } from "@/lib/use-rows-after-slide";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { statementIllustration } from "@/components/ui/illustrations";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import type { CardPurchase } from "@/features/split/purchases/purchases.types";
import { formatStatementDate } from "@/features/statements/utils/statement-date";
import { PURCHASE_MESSAGES as messages } from "@/features/split/purchases/purchases.messages";
import {
  TRANSACTION_LIST_BATCH_SIZE,
  TRANSACTION_LIST_WINDOW_SIZE,
} from "@/features/statements/statements.constants";

export type PurchaseListProps = { cardId: unknown; purchases: CardPurchase[] };

export function PurchaseList({ cardId, purchases }: PurchaseListProps) {
  const { data: cards } = useCards();
  const card = cards?.find((item) => item.id === cardId);
  const onCard = purchases.filter((purchase) => purchase.cardId === cardId);
  const rows = useRowsAfterSlide(onCard);
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <ScreenCaptureGuard />
      <FlatList
        data={rows}
        keyExtractor={(purchase) => purchase.source}
        contentContainerClassName="px-screen pt-screen-top pb-space-lg"
        showsVerticalScrollIndicator={false}
        initialNumToRender={TRANSACTION_LIST_BATCH_SIZE}
        maxToRenderPerBatch={TRANSACTION_LIST_BATCH_SIZE}
        windowSize={TRANSACTION_LIST_WINDOW_SIZE}
        ListHeaderComponent={
          <View className="gap-space-md">
            <ScreenHeader back="/split" title={messages.card} accent={messages.purchases} />
            {card && (
              <Text className="type-description text-muted-foreground">{getCardLabel(card)}</Text>
            )}
            <PrivacyLine icon={ListFilter} message={messages.excluded} />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            illustration={statementIllustration}
            title={messages.emptyTitle}
            accent={messages.emptyAccent}
            description={messages.noPurchases}
          >
            <Button
              title={messages.importPdf}
              onPress={() =>
                router.navigate({
                  pathname: "/statements/import",
                  params: card ? { cardId: card.id } : {},
                })
              }
            />
          </EmptyState>
        }
        renderItem={({ item, index }) => (
          <>
            {item.date !== onCard[index - 1]?.date && (
              <FieldLabel className="mt-space-lg" label={formatStatementDate(item.date)} />
            )}
            <PurchaseRow purchase={item} />
          </>
        )}
      />
    </SafeAreaView>
  );
}
