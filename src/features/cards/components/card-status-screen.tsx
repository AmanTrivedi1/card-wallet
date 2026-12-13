import { StatusScreen } from "@/components/ui/status-screen";
import { CARD_ERROR_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";

const BACK_TO_CARDS = { label: CARD_SCREEN_MESSAGES.backToCards, href: "/home" } as const;

export type CardStatusScreenProps = {
  isLoading: boolean;
  isError: boolean;
};

/** What a card screen shows while its card loads, fails to load, or doesn't exist. */
export function CardStatusScreen({ isLoading, isError }: CardStatusScreenProps) {
  if (isLoading) {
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

  return (
    <StatusScreen
      title={CARD_SCREEN_MESSAGES.cardNotFoundTitle}
      message={CARD_SCREEN_MESSAGES.cardNotFound}
      action={BACK_TO_CARDS}
    />
  );
}
