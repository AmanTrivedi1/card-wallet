import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { usePreventScreenCapture } from "expo-screen-capture";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  BILL_DAY_PRESETS,
  DEFAULT_CARD_COLOR,
  DEFAULT_REMINDER_DAYS_BEFORE,
} from "@/features/cards/cards.constants";
import { CARD_ERROR_MESSAGES } from "@/features/cards/cards.messages";
import {
  cardFormSchema,
  toCardFormValues,
  toPaymentCardInput,
  type CardFormValues,
  type ParsedCardForm,
} from "@/features/cards/cards.schemas";
import type { PaymentCard } from "@/features/cards/cards.types";
import {
  detectNetwork,
  getBinPrefill,
  getCvvLength,
  getFormattedCardNumberMaxLength,
  pickNextCardColor,
} from "@/features/cards/cards.utils";
import { useBinLookup } from "@/features/cards/hooks/use-bin-lookup";
import { useCreateCard, useUpdateCard } from "@/features/cards/hooks/use-card-mutations";
import { useCardSecrets } from "@/features/cards/hooks/use-card-secrets";
import { useCards } from "@/features/cards/hooks/use-cards";

const EMPTY_VALUES: CardFormValues = {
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

const BILL_DAY_PRESET_SET = new Set<number>(BILL_DAY_PRESETS);

/** Form values to start from: empty for a new card, the saved card's values when editing. */
function useInitialValues(card: PaymentCard | undefined) {
  const { revealSecrets } = useCardSecrets();
  // Decrypt once, when the edit screen opens. The values live only in the form.
  const [initial] = useState<{ values: CardFormValues; hasError: boolean }>(() => {
    if (!card) {
      return { values: EMPTY_VALUES, hasError: false };
    }
    try {
      return { values: toCardFormValues(card, revealSecrets(card)), hasError: false };
    } catch {
      return { values: EMPTY_VALUES, hasError: true };
    }
  });
  return initial;
}

/**
 * Add / edit card form: validation, live preview values, BIN pre-fill,
 * bill-day and reminder selection, and saving. Pass `card` to edit it.
 * The screens only lay out what this returns.
 */
export function useCardForm(card?: PaymentCard) {
  // The form shows the full card number: keep it out of screenshots.
  usePreventScreenCapture();
  const isEditing = Boolean(card);
  const initial = useInitialValues(card);
  const [submitError, setSubmitError] = useState<string>();
  const [isOtherDaySelected, setIsOtherDaySelected] = useState(() => {
    const day = Number(initial.values.dueDay);
    return Boolean(initial.values.dueDay) && !BILL_DAY_PRESET_SET.has(day);
  });
  const form = useForm<CardFormValues, unknown, ParsedCardForm>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: initial.values,
  });
  const { control, getValues, setValue } = form;
  const number = useWatch({ control, name: "number" });
  const nameOnCard = useWatch({ control, name: "nameOnCard" });
  const expiry = useWatch({ control, name: "expiry" });
  const cardType = useWatch({ control, name: "cardType" });
  const dueDay = useWatch({ control, name: "dueDay" });
  const issuerName = useWatch({ control, name: "issuerName" });
  const cardName = useWatch({ control, name: "cardName" });
  const color = useWatch({ control, name: "color" });
  const reminderEnabled = useWatch({ control, name: "reminderEnabled" });
  const reminderDaysBefore = useWatch({ control, name: "reminderDaysBefore" });
  const { data: savedCards } = useCards();
  const { binInfo, isLookingUp } = useBinLookup(number);
  const createCard = useCreateCard();
  const updateCard = useUpdateCard();
  const { dirtyFields } = form.formState;

  // New cards: suggest a color the user hasn't used yet, so cards look different on Home.
  useEffect(() => {
    if (!isEditing && savedCards && !dirtyFields.color) {
      setValue("color", pickNextCardColor(savedCards.map((saved) => saved.color)), {
        shouldDirty: false,
      });
    }
  }, [isEditing, savedCards, dirtyFields.color, setValue]);

  // Pre-fill bank details from the BIN lookup, without overwriting what's there.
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

  /** Turns the reminder off (null) or on, N days before the bill date. */
  const selectReminder = (daysBefore: number | null) => {
    setValue("reminderEnabled", daysBefore !== null, { shouldDirty: true });
    if (daysBefore !== null) {
      setValue("reminderDaysBefore", daysBefore, { shouldDirty: true });
    }
  };

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    const input = toPaymentCardInput(values);
    try {
      if (card) {
        await updateCard.mutateAsync({ cardId: card.id, input });
        router.back();
      } else {
        const created = await createCard.mutateAsync(input);
        router.replace({ pathname: "/cards/saved", params: { cardId: created.id } });
      }
    } catch {
      setSubmitError(CARD_ERROR_MESSAGES.saveFailed);
    }
  });

  return {
    isEditing,
    loadError: initial.hasError ? CARD_ERROR_MESSAGES.decryptFailed : undefined,
    control,
    setFocus: form.setFocus,
    preview: {
      number,
      nameOnCard,
      expiry,
      network: detectNetwork(number),
      issuerName,
      cardName,
      cardType,
      color,
    },
    numberInputMaxLength: getFormattedCardNumberMaxLength(number),
    cvvLength: getCvvLength(number),
    isCredit: cardType === "credit",
    hasBillDay: Boolean(dueDay),
    isBillDaySelected: (day: number) => !isOtherDaySelected && dueDay === String(day),
    isOtherDaySelected,
    selectBillDay,
    toggleOtherDay,
    isReminderSelected: (daysBefore: number | null) =>
      daysBefore === null ? !reminderEnabled : reminderEnabled && reminderDaysBefore === daysBefore,
    selectReminder,
    isLookingUp,
    submit,
    submitError,
    isSubmitting: form.formState.isSubmitting,
  };
}

export type CardFormState = ReturnType<typeof useCardForm>;
