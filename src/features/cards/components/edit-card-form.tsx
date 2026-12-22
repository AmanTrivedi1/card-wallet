import { Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { Notice } from "@/components/ui/notice";
import { CARD_FORM_MESSAGES } from "@/features/cards/cards.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { CardForm } from "./card-form";
import { CardFormScreen } from "./card-form-screen";

export type EditCardFormProps = {
  card: PaymentCard;
};

export function EditCardForm({ card }: EditCardFormProps) {
  const form = useCardForm(card);

  return (
    <CardFormScreen form={form}>
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {CARD_FORM_MESSAGES.editTitleStart}
          <AccentText>{CARD_FORM_MESSAGES.titleAccent}</AccentText>
        </Text>
      </View>

      {form.loadError ? (
        <Notice className="mt-5" message={form.loadError} />
      ) : (
        <CardForm form={form} />
      )}
    </CardFormScreen>
  );
}
