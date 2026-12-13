import { useLocalSearchParams } from "expo-router";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";
import { EditCardForm } from "@/features/cards/components/edit-card-form";
import { useCard } from "@/features/cards/hooks/use-cards";

export default function EditCardScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const { data: card, isLoading, isError } = useCard(cardId);

  if (!card) {
    return <CardStatusScreen isLoading={isLoading} isError={isError} />;
  }

  return <EditCardForm card={card} />;
}
