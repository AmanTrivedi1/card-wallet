import type { PropsWithChildren } from "react";
import { Notice } from "@/components/ui/notice";
import { EncryptedNote } from "./encrypted-note";
import { FormScreen } from "@/components/ui/form-screen";
import { CARD_FORM_MESSAGES } from "@/features/cards/cards.messages";
import type { CardFormState } from "@/features/cards/hooks/use-card-form";

type CardFormScreenProps = PropsWithChildren<{ form: CardFormState }>;

export function CardFormScreen({ form, children }: CardFormScreenProps) {
  const action = form.loadError
    ? undefined
    : {
        title: form.isEditing ? CARD_FORM_MESSAGES.saveChanges : CARD_FORM_MESSAGES.saveCard,
        loading: form.isSubmitting,
        onPress: form.submit,
      };
  return (
    <FormScreen
      sensitive
      action={action}
      actionHint={
        <>
          {form.submitError ? <Notice message={form.submitError} /> : null}
          <EncryptedNote />
        </>
      }
    >
      {children}
    </FormScreen>
  );
}
