import { Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { FieldLabel } from "@/components/ui/field-label";
import { EmptyState } from "@/components/ui/empty-state";
import { RetryNotice } from "@/components/ui/retry-notice";
import { cardIllustration } from "@/components/ui/illustrations";
import { useWalletHome } from "@/features/home/hooks/use-wallet-home";
import { WalletStats } from "@/features/cards/components/wallet-stats";
import { WalletHeader } from "@/features/cards/components/wallet-header";
import { CardListItem } from "@/features/cards/components/card-list-item";
import { CardsSkeleton } from "@/features/cards/components/cards-skeleton";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { UpcomingBillBanner } from "@/features/bills/components/upcoming-bill-banner";
import { CARD_ERROR_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

export default function HomeScreen() {
  const {
    greeting,
    firstName,
    cards,
    isLoading,
    isLoadingError,
    isRefetchError,
    isRetrying,
    retry,
    copyDetail,
    getCopiedField,
    copyError,
    upcomingBill,
    upcomingBillAmount,
    nextBillLabel,
    openAddCard,
    openCard,
    sendTestNotification,
  } = useWalletHome();
  const hasCards = cards.length > 0;

  return (
    <Screen contentClassName="pb-tab-bar">
      <WalletHeader
        greeting={greeting}
        firstName={firstName}
        hasAdd={isLoading || hasCards}
        onAddPress={hasCards ? openAddCard : undefined}
      />

      {isRefetchError ? <CardRefreshNotice isRetrying={isRetrying} onRetry={retry} /> : null}
      {isLoading ? (
        <CardsSkeleton />
      ) : isLoadingError ? (
        <RetryNotice
          isFirstLoad
          className="mt-space-3xl flex-1"
          message={CARD_ERROR_MESSAGES.loadFailed}
          onRetry={retry}
        />
      ) : !hasCards ? (
        <EmptyState
          className="flex-1"
          illustration={cardIllustration}
          title={CARD_HOME_MESSAGES.emptyTitleStart}
          accent={CARD_HOME_MESSAGES.emptyTitleAccent}
          description={CARD_HOME_MESSAGES.emptyBody}
        >
          <Button icon={Plus} title={CARD_HOME_MESSAGES.addCard} onPress={openAddCard} />
        </EmptyState>
      ) : (
        <>
          <WalletStats
            className="mt-space-xl"
            cardsCount={cards.length}
            nextBillLabel={nextBillLabel}
          />

          {upcomingBill ? (
            <UpcomingBillBanner
              className="mt-space-md"
              bill={upcomingBill}
              amount={upcomingBillAmount}
            />
          ) : null}

          <View className="mt-space-2xl mb-space-sm flex-row items-center justify-between">
            <FieldLabel label={CARD_HOME_MESSAGES.yourCards} />
            <Text className="type-caption text-muted-foreground">
              {CARD_HOME_MESSAGES.tapToOpen}
            </Text>
          </View>

          {copyError ? <Notice className="mb-space-md" message={copyError} /> : null}

          <View className="gap-space-md pb-space-xl">
            {cards.map((card) => (
              <CardListItem
                key={card.id}
                card={card}
                copiedField={getCopiedField(card.id)}
                onCopy={copyDetail}
                onPress={() => openCard(card.id)}
              />
            ))}
          </View>

          {__DEV__ ? (
            <Button
              variant="link"
              title={CARD_HOME_MESSAGES.testNotification}
              onPress={sendTestNotification}
            />
          ) : null}
        </>
      )}
    </Screen>
  );
}
