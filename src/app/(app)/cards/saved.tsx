import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { StatusScreen } from "@/components/ui/status-screen";
import { CARD_ERROR_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";
import { formatOrdinal } from "@/features/cards/cards.utils";
import { CARD_COLOR_CLASSES } from "@/features/cards/components/card-face";
import { SuccessMark } from "@/features/cards/components/success-mark";
import { useCard } from "@/features/cards/hooks/use-cards";
import { cn } from "@/lib/utils";

const BACK_TO_CARDS = { label: CARD_SCREEN_MESSAGES.backToCards, href: "/home" } as const;

export default function CardSavedScreen() {
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const { data: card, isLoading, isFetching, isError } = useCard(cardId ?? "");

  if (isLoading || (isFetching && !card)) {
    return <StatusScreen loading message={CARD_SCREEN_MESSAGES.openingSavedCard} />;
  }

  if (isError) {
    return (
      <StatusScreen
        title={CARD_SCREEN_MESSAGES.cardUnavailableTitle}
        message={CARD_ERROR_MESSAGES.loadFailed}
        action={BACK_TO_CARDS}
      />
    );
  }

  if (!card) {
    return (
      <StatusScreen
        title={CARD_SCREEN_MESSAGES.cardNotFoundTitle}
        message={CARD_SCREEN_MESSAGES.cardNotFound}
        action={BACK_TO_CARDS}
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

        <View className="mt-7 w-full flex-row items-center gap-3 rounded-xl border border-border bg-card p-4">
          <View className={cn("h-12 w-16 rounded-md border", CARD_COLOR_CLASSES[card.color])} />
          <View className="min-w-0 flex-1 gap-1">
            <Text className="font-body-semibold text-sm text-foreground" numberOfLines={1}>
              {cardTitle}
            </Text>
            {dueDayOrdinal ? (
              <Text className="font-body text-caption text-muted-foreground">
                {CARD_SCREEN_MESSAGES.billDateSummary(dueDayOrdinal)}
              </Text>
            ) : null}
          </View>
        </View>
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
