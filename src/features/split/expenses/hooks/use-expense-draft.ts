import { useState } from "react";
import { Keyboard } from "react-native";
import { usePreventRemove } from "expo-router";
import { useSaveExpense } from "./use-expenses";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parseAmount } from "@/features/split/shared/money";
import { useOpenSavedExpense } from "./use-open-saved-expense";
import type { Currency } from "@/features/split/shared/currencies";
import { allocateShares } from "@/features/split/expenses/utils/allocate-shares";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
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
  direct,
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
  const write = useSaveExpense(original?.id);
  const [payers, setPayers] = useState(start.payers);
  const [category, setCategory] = useState(start.category);
  const [repeat, setRepeat] = useState(start.repeat);
  const [picker, setPicker] = useState<Picker | null>(null);
  const [entry, setEntry] = useState<ExpenseDraft | null>(null);
  const [error, setIssue] = useState("");
  const [changed, setChanged] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const openSaved = useOpenSavedExpense({ ledgerId, userId, members, direct, original });
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const saving = isSubmitting || write.saving || isSaved;
  const isLocked = saving || write.uncertain;
  const hasConflict = write.rejection === "outdated";
  const needsReview = !!purchase && !purchase.isChecked;
  const isReviewing = needsReview && !!entry;
  const allowLeaving = usePreventRemove(
    !isLeaving && !isSaved && (isDirty || changed || saving || !!picker || !!entry),
    (attempt) => {
      if (saving) return;
      if (picker || ((isReviewing || hasConflict) && !write.uncertain)) {
        setPicker(null);
        backToForm();
        return;
      }
      askToLeave(attempt);
    },
  );
  function backToForm() {
    write.clearRejection();
    setEntry(null);
  }
  async function save(draft: ExpenseDraft) {
    setEntry(draft);
    const savedExpenseId = await write.save(draft);
    if (!savedExpenseId) return;
    setIsSaved(true);
    allowLeaving();
    openSaved(draft.type, savedExpenseId);
  }
  function open(next: Picker) {
    if (isLocked) return;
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
  const proceed = needsReview ? setEntry : save;
  const submitForm = handleSubmit(async ({ title, amount, currency, date, note }) => {
    Keyboard.dismiss();
    setIssue("");
    write.clearRejection();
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
      await proceed({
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
    await proceed({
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
  return {
    step: hasConflict ? 2 : picker || isReviewing ? 1 : 0,
    control,
    type,
    lender,
    borrower,
    rule,
    requiresReview,
    saving,
    isLocked,
    saveError: write.error,
    uncertain: write.uncertain,
    leaveSheet,
    hasConflict,
    continueFrom: (revision: number) => {
      setBaseRevision(revision);
      backToForm();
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
    entry,
    needsReview,
    isReviewing,
    error,
    submit: () => void (entry && (isReviewing || write.uncertain) ? save(entry) : submitForm()),
    open,
    backToForm,
    discard: allowLeaving,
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
