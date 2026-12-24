import type { ReactElement } from "react";
import { StatusScreen } from "@/components/ui/status-screen";
import { CARD_ERROR_MESSAGES, CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";

const BACK_TO_CARDS = { label: CARD_SCREEN_MESSAGES.backToCards, href: "/home" } as const;

export type CardStatusScreenProps = {
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Shown while loading, when the screen has one that matches its content. */
  skeleton?: ReactElement;
};

export function CardStatusScreen({ isLoading, isError, onRetry, skeleton }: CardStatusScreenProps) {
  if (isLoading) {
    return skeleton ?? <StatusScreen loading message={CARD_SCREEN_MESSAGES.openingSavedCard} />;
  }

  if (isError) {
    return (
      <StatusScreen
        title={CARD_SCREEN_MESSAGES.cardUnavailableTitle}
        message={CARD_ERROR_MESSAGES.loadFailed}
        onRetry={onRetry}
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
