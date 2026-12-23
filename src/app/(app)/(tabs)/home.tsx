import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { FieldLabel } from "@/components/ui/field-label";
import { ActivityIndicator, Text, View } from "react-native";
import { EmptyVault } from "@/features/cards/components/empty-vault";
import { useWalletHome } from "@/features/home/hooks/use-wallet-home";
import { WalletStats } from "@/features/cards/components/wallet-stats";
import { WalletHeader } from "@/features/cards/components/wallet-header";
import { CardListItem } from "@/features/cards/components/card-list-item";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { UpcomingBillBanner } from "@/features/bills/components/upcoming-bill-banner";
import { CARD_ERROR_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";

export default function HomeScreen() {
  const {
    greeting,
    firstName,
    initials,
    cards,
    isLoading,
    isLoadingError,
    isRefetchError,
    retry,
    copyDetail,
    getCopiedField,
    copyError,
    upcomingBill,
    nextBillLabel,
    openAddCard,
    openCard,
    openProfile,
    sendTestNotification,
  } = useWalletHome();
  const hasCards = cards.length > 0;

  return (
    <Screen contentClassName="pt-space-xl pb-tab-bar">
      <WalletHeader
        greeting={greeting}
        firstName={firstName}
        initials={initials}
        onAddPress={hasCards ? openAddCard : undefined}
        onAvatarPress={openProfile}
      />

      {isRefetchError ? <CardRefreshNotice onRetry={retry} /> : null}
      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-space-sm">
          <ActivityIndicator className="text-accent" />
          <Text className="font-body text-sm text-muted-foreground">
            {CARD_HOME_MESSAGES.loading}
          </Text>
        </View>
      ) : isLoadingError ? (
        <View className="flex-1 justify-center gap-space-md">
          <Notice message={CARD_ERROR_MESSAGES.loadFailed} />
          <Button variant="secondary" title="Try again" onPress={retry} />
        </View>
      ) : !hasCards ? (
        <EmptyVault onAddPress={openAddCard} />
      ) : (
        <>
          <WalletStats
            className="mt-space-xl"
            cardsCount={cards.length}
            nextBillLabel={nextBillLabel}
          />

          {upcomingBill ? <UpcomingBillBanner className="mt-space-md" bill={upcomingBill} /> : null}

          <View className="mt-space-2xl mb-space-sm flex-row items-center justify-between">
            <FieldLabel label={CARD_HOME_MESSAGES.yourCards} />
            <Text className="font-body text-caption text-muted-foreground">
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
