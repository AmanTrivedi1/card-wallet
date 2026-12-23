import { CardForm } from "./card-form";
import { Notice } from "@/components/ui/notice";
import { CardFormScreen } from "./card-form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { PaymentCard } from "@/features/cards/cards.types";
import { useCardForm } from "@/features/cards/hooks/use-card-form";
import { CARD_FORM_MESSAGES } from "@/features/cards/cards.messages";

export type EditCardFormProps = {
  card: PaymentCard;
};

export function EditCardForm({ card }: EditCardFormProps) {
  const form = useCardForm(card);

  return (
    <CardFormScreen form={form}>
      <ScreenHeader
        back="/home"
        title={CARD_FORM_MESSAGES.editTitleStart}
        accent={CARD_FORM_MESSAGES.titleAccent}
      />

      {form.loadError ? (
        <Notice className="mt-space-lg" message={form.loadError} />
      ) : (
        <CardForm form={form} />
      )}
    </CardFormScreen>
  );
}
