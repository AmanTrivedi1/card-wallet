import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { DEFAULT_CARD_COLOR, DEFAULT_REMINDER_DAYS_BEFORE } from "@/features/cards/cards.constants";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import {
  cardFormSchema,
  toPaymentCardInput,
  type CardFormValues,
  type ParsedCardForm,
} from "@/features/cards/cards.schemas";
import {
  detectNetwork,
  getBinPrefill,
  getCvvLength,
  getFormattedCardNumberMaxLength,
} from "@/features/cards/cards.utils";
import { useBinLookup } from "@/features/cards/hooks/use-bin-lookup";
import { useCreateCard } from "@/features/cards/hooks/use-card-mutations";

const DEFAULT_VALUES: CardFormValues = {
  cardType: "credit",
  number: "",
  nameOnCard: "",
  expiry: "",
  cvv: "",
  issuerName: "",
  cardName: "",
  color: DEFAULT_CARD_COLOR,
  dueDay: "",
  // A bill reminder is on whenever a bill day is chosen (toPaymentCardInput
  // turns it off without one), matching the "Card saved" design.
  reminderEnabled: true,
  reminderDaysBefore: DEFAULT_REMINDER_DAYS_BEFORE,
};

/**
 * Add card form: validation, live preview values, BIN pre-fill, bill-day
 * selection and saving. The screen only lays out what this returns.
 */
export function useAddCardForm() {
  const [submitError, setSubmitError] = useState<string>();
  const [isOtherDaySelected, setIsOtherDaySelected] = useState(false);
  const form = useForm<CardFormValues, unknown, ParsedCardForm>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const { control, getValues, setValue } = form;
  const number = useWatch({ control, name: "number" });
  const nameOnCard = useWatch({ control, name: "nameOnCard" });
  const expiry = useWatch({ control, name: "expiry" });
  const cardType = useWatch({ control, name: "cardType" });
  const dueDay = useWatch({ control, name: "dueDay" });
  const { binInfo, isLookingUp } = useBinLookup(number);
  const createCard = useCreateCard();
  const { dirtyFields } = form.formState;

  // Pre-fill bank details from the BIN lookup, without overwriting user edits.
  useEffect(() => {
    if (!binInfo) {
      return;
    }

    const prefill = getBinPrefill(
      binInfo,
      {
        issuerName: getValues("issuerName"),
        cardName: getValues("cardName"),
        cardType: getValues("cardType"),
      },
      {
        issuerName: dirtyFields.issuerName,
        cardName: dirtyFields.cardName,
        cardType: dirtyFields.cardType,
      },
    );

    if (prefill.issuerName !== undefined) {
      setValue("issuerName", prefill.issuerName, { shouldDirty: false });
    }
    if (prefill.cardName !== undefined) {
      setValue("cardName", prefill.cardName, { shouldDirty: false });
    }
    if (prefill.cardType !== undefined) {
      setValue("cardType", prefill.cardType, { shouldDirty: false });
    }
  }, [binInfo, dirtyFields, getValues, setValue]);

  const setDueDay = (value: string) => {
    setValue("dueDay", value, { shouldDirty: true, shouldValidate: true });
  };

  /** Picks a preset bill day; picking the selected one again clears it. */
  const selectBillDay = (day: number) => {
    const isSameDay = !isOtherDaySelected && dueDay === String(day);
    setIsOtherDaySelected(false);
    setDueDay(isSameDay ? "" : String(day));
  };

  /** Shows (or hides) the input for a bill day that isn't a preset. */
  const toggleOtherDay = () => {
    setIsOtherDaySelected((current) => !current);
    setDueDay("");
  };

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      const card = await createCard.mutateAsync(toPaymentCardInput(values));
      router.replace({ pathname: "/cards/saved", params: { cardId: card.id } });
    } catch {
      setSubmitError(CARD_ERROR_MESSAGES.saveFailed);
    }
  });

  return {
    control,
    setFocus: form.setFocus,
    preview: { number, nameOnCard, expiry, network: detectNetwork(number) },
    numberInputMaxLength: getFormattedCardNumberMaxLength(number),
    cvvLength: getCvvLength(number),
    isCredit: cardType === "credit",
    isBillDaySelected: (day: number) => !isOtherDaySelected && dueDay === String(day),
    isOtherDaySelected,
    selectBillDay,
    toggleOtherDay,
    isLookingUp,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
  };
}
