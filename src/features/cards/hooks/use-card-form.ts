import { toast } from "@/lib/toast";
import { useCards } from "./use-cards";
import { useBinLookup } from "./use-bin-lookup";
import { useSaveCard } from "./use-card-mutations";
import { useForm, useWatch } from "react-hook-form";
import { useCardSecrets } from "./use-card-secrets";
import { zodResolver } from "@hookform/resolvers/zod";
import { router, usePreventRemove } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { getBinPrefill } from "@/features/cards/utils/bin-prefill";
import { pickNextCardColor } from "@/features/cards/utils/card-format";
import type { PaymentCard, ScannedCard } from "@/features/cards/cards.types";
import { CARD_ERROR_MESSAGES, CARD_TOAST_MESSAGES } from "@/features/cards/cards.messages";
import {
  detectNetwork,
  getCvvLength,
  getFormattedCardNumberMaxLength,
} from "@/features/cards/utils/card-number";
import {
  BILL_DAY_PRESETS,
  DEFAULT_CARD_COLOR,
  DEFAULT_REMINDER_DAYS_BEFORE,
} from "@/features/cards/cards.constants";
import {
  cardFormSchema,
  toCardFormValues,
  toPaymentCardInput,
  type CardFormValues,
  type ParsedCardForm,
} from "@/features/cards/cards.schemas";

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
  const isEditing = Boolean(card);
  const initial = useInitialValues(card);
  const [submitError, setSubmitError] = useState<string>();
  const [isSaved, setIsSaved] = useState(false);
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
  const saveCard = useSaveCard(card?.id);
  const { dirtyFields, isSubmitting } = form.formState;
  const protectedFields = useRef({
    issuerName: Boolean(initial.values.issuerName),
    cardName: Boolean(initial.values.cardName),
    cardType: isEditing,
  });

  const markManual = (field: keyof typeof protectedFields.current) => {
    protectedFields.current[field] = true;
  };

  useEffect(() => {
    if (!isEditing && savedCards && !dirtyFields.color) {
      setValue("color", pickNextCardColor(savedCards.map((saved) => saved.color)), {
        shouldDirty: false,
      });
    }
  }, [isEditing, savedCards, dirtyFields.color, setValue]);

  useEffect(() => {
    const prefill = getBinPrefill(binInfo, getValues(), protectedFields.current);

    if (prefill.issuerName !== undefined) {
      setValue("issuerName", prefill.issuerName, { shouldDirty: false });
    }
    if (prefill.cardName !== undefined) {
      setValue("cardName", prefill.cardName, { shouldDirty: false });
    }
    if (prefill.cardType !== undefined) {
      setValue("cardType", prefill.cardType, { shouldDirty: false });
    }
  }, [binInfo, getValues, setValue]);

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

  const allowLeaving = usePreventRemove(isSubmitting && !isSaved);
  const submit = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    const input = toPaymentCardInput(values);
    try {
      const saved = await saveCard(input);
      setIsSaved(true);
      allowLeaving();
      if (card) {
        router.back();
        toast.add({ title: CARD_TOAST_MESSAGES.updated });
      } else {
        router.replace({ pathname: "/cards/saved", params: { cardId: saved.id } });
      }
    } catch {
      setSubmitError(CARD_ERROR_MESSAGES.saveFailed);
    }
  });

  return {
    isEditing,
    applyScan,
    markManual,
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
    isSubmitting,
  };
}

export type CardFormState = ReturnType<typeof useCardForm>;
