import { ActivityIndicator, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { CARD_ERROR_MESSAGES, CARD_HOME_MESSAGES } from "@/features/cards/cards.messages";
import { CardStack } from "@/features/cards/components/card-stack";
import { EmptyVault } from "@/features/cards/components/empty-vault";
import { UpcomingBillBanner } from "@/features/cards/components/upcoming-bill-banner";
import { WalletHeader } from "@/features/cards/components/wallet-header";
import { WalletStats } from "@/features/cards/components/wallet-stats";
import { useWalletHome } from "@/features/cards/hooks/use-wallet-home";

export default function HomeScreen() {
  const {
    greeting,
    firstName,
    initials,
    cards,
    isLoading,
    isError,
    retry,
    frontCardId,
    selectCard,
    upcomingBill,
    nextBillLabel,
    openAddCard,
    openAccountMenu,
  } = useWalletHome();
  const hasCards = cards.length > 0;

  return (
    <Screen contentClassName="pt-6">
      <WalletHeader
        greeting={greeting}
        firstName={firstName}
        initials={initials}
        onAddPress={hasCards ? openAddCard : undefined}
        onAvatarPress={openAccountMenu}
      />

      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator className="text-accent" />
          <Text className="font-body text-sm text-muted-foreground">
            {CARD_HOME_MESSAGES.loading}
          </Text>
        </View>
      ) : isError ? (
        <View className="flex-1 justify-center gap-4">
          <Notice message={CARD_ERROR_MESSAGES.loadFailed} />
          <Button variant="secondary" title="Try again" onPress={retry} />
        </View>
      ) : !hasCards || !frontCardId ? (
        <EmptyVault onAddPress={openAddCard} />
      ) : (
        <>
          <WalletStats className="mt-6" cardsCount={cards.length} nextBillLabel={nextBillLabel} />

          <View className="mt-7 mb-3 flex-row items-center justify-between">
            <FieldLabel label={CARD_HOME_MESSAGES.yourCards} />
            {cards.length > 1 ? (
              <Text className="font-body text-caption text-muted-foreground">
                {CARD_HOME_MESSAGES.tapToBringForward}
              </Text>
            ) : null}
          </View>

          <CardStack cards={cards} frontCardId={frontCardId} onSelectCard={selectCard} />

          {upcomingBill ? <UpcomingBillBanner className="mt-5" bill={upcomingBill} /> : null}
        </>
      )}
    </Screen>
  );
}
