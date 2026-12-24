import { useLocalSearchParams } from "expo-router";
import { useCard } from "@/features/cards/hooks/use-cards";
import { EditCardForm } from "@/features/cards/components/edit-card-form";
import { CardFormSkeleton } from "@/features/cards/components/card-form-skeleton";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";

export default function EditCardScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const { data: card, isLoading, isError, refetch } = useCard(cardId);

  if (!card) {
    return (
      <CardStatusScreen
        isLoading={isLoading}
        isError={isError}
        onRetry={() => void refetch()}
        skeleton={<CardFormSkeleton />}
      />
    );
  }

  return <EditCardForm card={card} />;
}
