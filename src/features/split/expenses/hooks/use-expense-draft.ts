import { zodResolver } from "@hookform/resolvers/zod";
import { usePreventRemove } from "expo-router";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Alert, Keyboard } from "react-native";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  expenseFormSchema,
  type ExpenseFormValues,
} from "@/features/split/expenses/expenses.schemas";
import type {
  Category,
  ExpenseDraft,
  Member,
  Payers,
  SplitRule,
} from "@/features/split/expenses/expenses.types";
import {
  allocateShares,
  EQUAL_SPLIT,
  needsReview,
} from "@/features/split/expenses/utils/allocate-shares";
import {
  checkParticipants,
  checkPayments,
  parsePaise,
} from "@/features/split/expenses/utils/payments";
import { toTripDate } from "@/features/split/groups/utils/trip-date";
import { useSaveExpense } from "./use-save-expense";

type Picker = "category" | "participants" | "payers" | "split";
export type DraftOptions = {
  ledgerId: string;
  userId: string;
  members: Member[];
  direct: boolean;
  defaultRule: SplitRule | null;
  refreshMembers: () => Promise<{ ids: string[]; revision: number } | null>;
};

export function useExpenseDraft({
  ledgerId,
  userId,
  members,
  refreshMembers,
  defaultRule,
}: DraftOptions) {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { isDirty, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: { title: "", amount: "", note: "", date: toTripDate(new Date()) },
  });
  const total = parsePaise(useWatch({ control, name: "amount", defaultValue: "" })) ?? 0;
  const [participantIds, setParticipants] = useState(() => members.map((member) => member.id));
  const [rule, setRule] = useState(defaultRule ?? EQUAL_SPLIT);
  const [requiresReview, setRequiresReview] = useState(
    () => !!defaultRule && needsReview(defaultRule, participantIds),
  );
  const [type, setType] = useState<"purchase" | "iou">("purchase");
  const [lender, setLender] = useState(userId);
  const borrower = members.find((member) => member.id !== lender);
  const [savedId, setSavedId] = useState("");
  const write = useSaveExpense();
  const [payers, setPayers] = useState<Payers>({ mode: "single", id: userId });
  const [category, setCategory] = useState<Category>("other");
  const [picker, setPicker] = useState<Picker | null>(null);
  const [review, setReview] = useState<ExpenseDraft | null>(null);
  const [error, setIssue] = useState("");
  const [changed, setChanged] = useState(false);
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(
    !leaving && !savedId && (isDirty || changed || !!picker || !!review),
    ({ repeat }) => {
      if (write.saving) return;
      if (picker || (review && !write.uncertain)) {
        write.clearError();
        setPicker(null);
        setReview(null);
        return;
      }
      Alert.alert(
        messages.discardTitle,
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
  const submit = handleSubmit(async ({ title, amount, date, note }) => {
    Keyboard.dismiss();
    setIssue("");
    const totalPaise = parsePaise(amount);
    if (!totalPaise) return;
    const current = await refreshMembers();
    if (!current) return setIssue(messages.failed);
    const { ids: activeIds, revision } = current;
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
        currency: "INR",
        category,
        method: "equal",
        payments: [{ id: lender, paise: totalPaise }],
        shares: [{ id: borrower.id, input: 1, paise: totalPaise }],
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
    const result = checkPayments(totalPaise, payers, activeIds);
    if (!result.payments) return setIssue(result.error);
    const allocation = allocateShares(totalPaise, participantIds, rule);
    if (!allocation.shares) return setIssue(allocation.error);
    setReview({
      ledgerId,
      title,
      totalPaise,
      date,
      note,
      currency: "INR",
      category,
      revision,
      type,
      method: rule.method,
      shares: allocation.shares,
      payments: result.payments,
    });
  });
  return {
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
    participantIds,
    payers,
    category,
    picker,
    review,
    error,
    isSubmitting,
    submit,
    open,
    edit: () => {
      write.clearError();
      setReview(null);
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
