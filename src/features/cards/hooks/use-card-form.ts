import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { usePreventScreenCapture } from "expo-screen-capture";
import { useCallback, useEffect, useState } from "react";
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
import type { ScannedCard } from "@/features/cards/nfc/emv-reader";
import { getBinPrefill } from "@/features/cards/utils/bin-prefill";
import { pickNextCardColor } from "@/features/cards/utils/card-format";
import {
  detectNetwork,
  getCvvLength,
  getFormattedCardNumberMaxLength,
} from "@/features/cards/utils/card-number";
import { useBinLookup } from "./use-bin-lookup";
import { useCreateCard, useUpdateCard } from "./use-card-mutations";
import { useCardSecrets } from "./use-card-secrets";
import { useCards } from "./use-cards";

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
  reminderEnabled: true,
  reminderDaysBefore: DEFAULT_REMINDER_DAYS_BEFORE,
};

const BILL_DAY_PRESET_SET = new Set<number>(BILL_DAY_PRESETS);

function useInitialValues(card: PaymentCard | undefined) {
  const { revealSecrets } = useCardSecrets();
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

export function useCardForm(card?: PaymentCard) {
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

  useEffect(() => {
    if (!isEditing && savedCards && !dirtyFields.color) {
      setValue("color", pickNextCardColor(savedCards.map((saved) => saved.color)), {
        shouldDirty: false,
      });
    }
  }, [isEditing, savedCards, dirtyFields.color, setValue]);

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

  const applyScan = useCallback(
    (scan: ScannedCard) => {
      const previous = getValues();
      const changed = previous.number && previous.number !== scan.number;
      const options = { shouldDirty: true, shouldValidate: true };

      setValue("number", scan.number, options);

      if (changed) {
        setValue("cvv", "", { shouldDirty: true });

        if (!scan.expiry) {
          setValue("expiry", "", { shouldDirty: true });
        }

        if (!scan.nameOnCard) {
          setValue("nameOnCard", "", { shouldDirty: true });
        }

        setValue("issuerName", "", { shouldDirty: true });
        setValue("cardName", "", { shouldDirty: true });
      }

      if (scan.expiry) {
        setValue("expiry", scan.expiry, options);
      }

      if (scan.nameOnCard) {
        setValue("nameOnCard", scan.nameOnCard, options);
      }
    },
    [getValues, setValue],
  );

  const setDueDay = (value: string) => {
    setValue("dueDay", value, { shouldDirty: true, shouldValidate: true });
  };

  const selectBillDay = (day: number) => {
    const isSameDay = !isOtherDaySelected && dueDay === String(day);
    setIsOtherDaySelected(false);
    setDueDay(isSameDay ? "" : String(day));
  };

  const toggleOtherDay = () => {
    setIsOtherDaySelected((current) => !current);
    setDueDay("");
  };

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
    applyScan,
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
