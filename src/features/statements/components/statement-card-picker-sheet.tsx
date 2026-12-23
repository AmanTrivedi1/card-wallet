import { router } from "expo-router";
import { Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/button";
import { StatementCardRow } from "./statement-card-row";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { PaymentCard } from "@/features/cards/cards.types";
import { STATEMENT_REVIEW_MESSAGES } from "@/features/statements/statements.messages";

export type StatementCardPickerSheetProps = {
  isOpen: boolean;
  candidates: PaymentCard[];
  selectedCardId: string | null;
  statementLastFour: string;
  onSelect: (card: PaymentCard) => void;
  onClose: () => void;
};

export function StatementCardPickerSheet({
  isOpen,
  candidates,
  selectedCardId,
  statementLastFour,
  onSelect,
  onClose,
}: StatementCardPickerSheetProps) {
  const addCard = () => {
    onClose();
    router.navigate("/cards/add");
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      <Text className="font-display text-display-sm tracking-display text-foreground">
        {STATEMENT_REVIEW_MESSAGES.pickerTitleStart}
        <AccentText>{STATEMENT_REVIEW_MESSAGES.pickerTitleAccent}</AccentText>
      </Text>

      {candidates.length > 0 ? (
        <>
          <Text className="mt-space-xs font-body text-md text-muted-foreground">
            {STATEMENT_REVIEW_MESSAGES.pickerBody(statementLastFour)}
          </Text>
          <View className="mt-space-lg gap-space-sm">
            {candidates.map((card) => (
              <StatementCardRow
                key={card.id}
                card={card}
                statementLastFour={statementLastFour}
                isSelected={card.id === selectedCardId}
                onPress={() => onSelect(card)}
              />
            ))}
          </View>
        </>
      ) : (
        <>
          <Text className="mt-space-xs font-body text-md text-muted-foreground">
            {STATEMENT_REVIEW_MESSAGES.noMatchingCard(statementLastFour)}
          </Text>
          <Button
            className="mt-space-xl"
            icon={Plus}
            title={STATEMENT_REVIEW_MESSAGES.addCard}
            onPress={addCard}
          />
        </>
      )}
    </BottomSheet>
  );
}
