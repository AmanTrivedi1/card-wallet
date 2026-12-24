import { useLocalSearchParams } from "expo-router";
import { useCardDetails } from "@/features/cards/hooks/use-card-details";
import { CardDetailsView } from "@/features/cards/components/card-details-view";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";
import { CardDetailsSkeleton } from "@/features/cards/components/card-details-skeleton";
import { CardStatementsSection } from "@/features/statements/components/card-statements-section";

export default function CardDetailsScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const details = useCardDetails(cardId);

  if (!details.card) {
    return (
      <CardStatusScreen
        isLoading={details.isLoading}
        isError={details.isError}
        onRetry={details.retry}
        skeleton={<CardDetailsSkeleton />}
      />
    );
  }

  return (
    <CardDetailsView
      card={details.card}
      details={details}
      extraSections={
        details.card.cardType === "credit" ? (
          <CardStatementsSection className="mt-space-xl" cardId={details.card.id} />
        ) : null
      }
    />
  );
}
