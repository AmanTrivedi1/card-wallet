import { useState } from "react";
import { usePreventRemove } from "expo-router";
import { Alert, Keyboard } from "react-native";
import { useSaveExpense } from "./use-expenses";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parseAmount } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import { allocateShares } from "@/features/split/expenses/utils/allocate-shares";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { checkParticipants, checkPayments } from "@/features/split/expenses/utils/payments";
import { startEditDraft, startNewDraft } from "@/features/split/expenses/utils/start-draft";
import type {
  Category,
  ExpenseDraft,
  Member,
  Payers,
  SplitRule,
} from "@/features/split/expenses/expenses.types";
import {
  expenseFormSchema,
  type Expense,
  type ExpenseFormValues,
  type Frequency,
} from "@/features/split/expenses/expenses.schemas";

type Picker = "category" | "currency" | "participants" | "payers" | "split";
export type DraftOptions = {
  ledgerId: string;
  userId: string;
  members: Member[];
  direct: boolean;
  defaultRule: SplitRule | null;
  lastCurrency: Currency;
  original?: Expense;
  purchase?: PurchaseDraft;
  refreshMembers: () => Promise<{ ids: string[]; revision: number } | null>;
};

export function useExpenseDraft({
  ledgerId,
  userId,
  members,
  refreshMembers,
  defaultRule,
  lastCurrency,
  original,
  purchase,
}: DraftOptions) {
  const [start] = useState(() =>
    original
      ? startEditDraft(original, members, userId)
      : startNewDraft(members, userId, defaultRule, lastCurrency, purchase),
  );

  const [baseRevision, setBaseRevision] = useState(original?.revision);
  const {
    control,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { isDirty, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: start.values,
  });
  const [amount, currency] = useWatch({ control, name: ["amount", "currency"] });
  const total = parseAmount(amount, currency) ?? 0;
  const [participantIds, setParticipants] = useState(start.participantIds);
  const [rule, setRule] = useState(start.rule);
  const [requiresReview, setRequiresReview] = useState(start.requiresReview);
  const [type, setType] = useState(start.type);
  const [lender, setLender] = useState(start.lender);
  const borrower = members.find((member) => member.id !== lender);
  const [savedId, setSavedId] = useState("");
  const write = useSaveExpense(original?.id);
  const [payers, setPayers] = useState(start.payers);
  const [category, setCategory] = useState(start.category);
  const [repeat, setRepeat] = useState(start.repeat);
  const [picker, setPicker] = useState<Picker | null>(null);
  const [review, setReview] = useState<ExpenseDraft | null>(null);
  const [error, setIssue] = useState("");
  const [changed, setChanged] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const allowLeaving = usePreventRemove(
    !leaving && !savedId && (isDirty || changed || !!picker || !!review),
    ({ repeat }) => {
      if (write.saving) return;
      if (picker || (review && !write.uncertain)) {
        setPicker(null);
        closeReview();
        return;
      }
      Alert.alert(
        original ? messages.discardChanges : messages.discardTitle,
        write.uncertain ? messages.saveError : messages.discardHint,
        [
          { text: messages.keep, style: "cancel" },
          {
            text: messages.discard,
            style: "destructive",
            onPress: () => {
              setLeaving(true);
              repeat();
            },
          },
        ],
      );
    },
  );
  function closeReview() {
    write.clearRejection();
    setReview(null);
  }
  function open(next: Picker) {
    if (isSubmitting) return;
    Keyboard.dismiss();
    if ((next === "payers" || next === "split") && !total) {
      setError("amount", { message: messages.invalidAmount }, { shouldFocus: true });
      return;
    }
    if (next === "payers" || next === "split") clearErrors("amount");
    setIssue("");
    setPicker(next);
  }
  function apply() {
    setChanged(true);
    setPicker(null);
  }
  const submit = handleSubmit(async ({ title, amount, currency, date, note }) => {
    Keyboard.dismiss();
    setIssue("");
    const totalPaise = parseAmount(amount, currency);
    if (!totalPaise) return;
    const current = await refreshMembers();
    if (!current) return setIssue(messages.failed);
    const { ids: activeIds, revision } = current;
    const edited = original && { expenseId: original.id, expenseRevision: baseRevision };
    const repeatChoice = repeat ?? (start.repeat ? null : undefined);
    if (type === "iou") {
      if (
        !borrower ||
        activeIds.length !== 2 ||
        !activeIds.includes(lender) ||
        !activeIds.includes(borrower.id)
      )
        return setIssue(messages.stale);
      setReview({
        ledgerId,
        revision,
        type,
        title,
        totalPaise,
        date,
        note,
        currency,
        category,
        method: "equal",
        payments: [{ id: lender, paise: totalPaise }],
        shares: [{ id: borrower.id, input: 1, paise: totalPaise }],
        source: start.source,
        repeat: repeatChoice,
        ...edited,
      });
      return;
    }
    if (
      requiresReview ||
      activeIds.length !== members.length ||
      members.some((member) => !activeIds.includes(member.id))
    ) {
      setRequiresReview(true);
      return setIssue(messages.staleRule);
    }
    const issue = checkParticipants(participantIds, activeIds);
    if (issue) return setIssue(issue);
    const result = checkPayments(totalPaise, currency, payers, activeIds);
    if (!result.payments) return setIssue(result.error);
    const allocation = allocateShares(totalPaise, currency, participantIds, rule);
    if (!allocation.shares) return setIssue(allocation.error);
    setReview({
      ledgerId,
      title,
      totalPaise,
      date,
      note,
      currency,
      category,
      revision,
      type,
      method: rule.method,
      shares: allocation.shares,
      payments: result.payments,
      source: start.source,
      repeat: repeatChoice,
      ...edited,
    });
  });
  const hasConflict = write.rejection === "outdated";
  const isFinalStep = !!savedId || hasConflict;
  return {
    step: isFinalStep ? 2 : picker || review ? 1 : 0,
    control,
    type,
    lender,
    borrower,
    rule,
    requiresReview,
    savedId,
    saving: write.saving,
    saveError: write.error,
    uncertain: write.uncertain,
    hasConflict,
    continueFrom: (revision: number) => {
      setBaseRevision(revision);
      closeReview();
    },
    save: async () => {
      if (!review) return;
      const id = await write.save(review);
      if (id) setSavedId(id);
    },
    changeType: (value: "purchase" | "iou") => {
      setType(value);
      setChanged(true);
      setIssue("");
    },
    chooseLender: (id: string) => {
      setLender(id);
      setChanged(true);
    },
    chooseRule: (value: SplitRule) => {
      setRule(value);
      setRequiresReview(false);
      apply();
    },
    total,
    currency,
    participantIds,
    payers,
    category,
    repeat,
    picker,
    review,
    error,
    isSubmitting,
    submit,
    open,
    edit: closeReview,
    discard: () => {
      setLeaving(true);
      allowLeaving();
    },
    chooseRepeat: (value: Frequency | null) => {
      setRepeat(value);
      setChanged(true);
    },
    chooseCurrency: (value: Currency) => {
      setValue("currency", value, { shouldDirty: true });
      clearErrors("amount");
      setPicker(null);
    },
    chooseCategory: (value: Category) => {
      setCategory(value);
      apply();
    },
    chooseParticipants: (ids: string[]) => {
      if (
        rule.method !== "equal" &&
        (ids.length !== participantIds.length || ids.some((id) => !participantIds.includes(id)))
      )
        setRequiresReview(true);
      setParticipants(ids);
      apply();
    },
    choosePayers: (value: Payers) => {
      setPayers(value);
      apply();
    },
  };
}

export type ExpenseDraftState = ReturnType<typeof useExpenseDraft>;
