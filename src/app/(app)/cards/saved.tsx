import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";
import { SuccessMark } from "@/features/cards/components/success-mark";
import { useCard } from "@/features/cards/hooks/use-cards";
import { formatOrdinal } from "@/utils/date";

export default function CardSavedScreen() {
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const { data: card, isLoading, isFetching, isError } = useCard(cardId ?? "");

  if (!card) {
    return <CardStatusScreen isLoading={isLoading || isFetching} isError={isError} />;
  }

  const cardTitle = [card.issuerName, card.cardName].filter(Boolean).join(" ");
  const dueDayOrdinal = card.dueDay !== null ? formatOrdinal(card.dueDay) : null;
  const reminder =
    dueDayOrdinal && card.reminderEnabled
      ? CARD_SCREEN_MESSAGES.reminderSummary(card.reminderDaysBefore, dueDayOrdinal)
      : "";

  return (
    <Screen contentClassName="items-center pt-10 pb-6">
      <View className="w-full flex-1 items-center">
        <SuccessMark />
        <Text className="mt-7 text-center font-display text-display-md tracking-display text-foreground">
          card <Text className="font-display-italic text-success">secured</Text>
        </Text>
        <Text className="mt-3 max-w-80 text-center font-body text-md text-muted-foreground">
          {CARD_SCREEN_MESSAGES.savedSummary(cardTitle, card.lastFour)}
          {reminder}
        </Text>
      </View>

      <ScreenActions className="w-full gap-3 pt-10 pb-0">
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
