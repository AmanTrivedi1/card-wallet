import { useLocalSearchParams } from "expo-router";
import { useCard } from "@/features/cards/hooks/use-cards";
import { EditCardForm } from "@/features/cards/components/edit-card-form";
import { CardStatusScreen } from "@/features/cards/components/card-status-screen";

export default function EditCardScreen() {
  const { cardId } = useLocalSearchParams<{ cardId: string }>();
  const { data: card, isLoading, isError } = useCard(cardId);

  if (!card) {
    return <CardStatusScreen isLoading={isLoading} isError={isError} />;
  }

  return <EditCardForm card={card} />;
}
