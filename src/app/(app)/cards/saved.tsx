import { Text, View } from "react-native";
import { formatOrdinal } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { router, useLocalSearchParams } from "expo-router";
import { useCard } from "@/features/cards/hooks/use-cards";
import { ScreenActions } from "@/components/ui/screen-actions";
import { CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import { SuccessMark } from "@/features/cards/components/success-mark";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";

export default function CardSavedScreen() {
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const { data: card, isLoading, isFetching, isError, refetch } = useCard(cardId ?? "");

  if (!card) {
    return (
      <CardStatusScreen
        isLoading={isLoading || isFetching}
        isError={isError}
        onRetry={() => void refetch()}
      />
    );
  }

  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
  const dueDayOrdinal = card.dueDay !== null ? formatOrdinal(card.dueDay) : null;
  const reminder =
    dueDayOrdinal && card.reminderEnabled
      ? CARD_SCREEN_MESSAGES.reminderSummary(card.reminderDaysBefore, dueDayOrdinal)
      : "";

  return (
    <Screen contentClassName="items-center pt-space-4xl pb-space-xl">
      <View className="w-full flex-1 items-center">
        <SuccessMark />
        <Text
          accessibilityRole="header"
          className="mt-space-2xl text-center type-title-lg text-foreground"
        >
          card <Text className="font-display-italic text-success">secured</Text>
        </Text>
        <Text className="mt-space-sm max-w-80 text-center type-body text-muted-foreground">
          {CARD_SCREEN_MESSAGES.savedSummary(cardTitle, card.lastFour)}
          {reminder}
        </Text>
      </View>

      <ScreenActions className="w-full gap-space-sm pt-space-4xl pb-0">
        <Button title="Go to my cards" onPress={() => router.replace("/home")} />
        <Button
          title="Add another card"
          variant="secondary"
          onPress={() => router.replace("/cards/add")}
        />
      </ScreenActions>
    </Screen>
  );
}
