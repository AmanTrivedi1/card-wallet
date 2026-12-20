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
} from "@/features/split/expenses/expenses.types";
import {
  checkParticipants,
  checkPayments,
  parsePaise,
} from "@/features/split/expenses/utils/payments";
import { toTripDate } from "@/features/split/groups/utils/trip-date";

type Picker = "category" | "participants" | "payers";
export type DraftOptions = {
  ledgerId: string;
  userId: string;
  members: Member[];
  refreshMembers: () => Promise<string[] | null>;
};

export function useExpenseDraft({ ledgerId, userId, members, refreshMembers }: DraftOptions) {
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
  const [payers, setPayers] = useState<Payers>({ mode: "single", id: userId });
  const [category, setCategory] = useState<Category>("other");
  const [picker, setPicker] = useState<Picker | null>(null);
  const [review, setReview] = useState<ExpenseDraft | null>(null);
  const [error, setIssue] = useState("");
  const [changed, setChanged] = useState(false);
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(!leaving && (isDirty || changed || !!picker || !!review), ({ repeat }) => {
    if (picker || review) {
      setPicker(null);
      setReview(null);
      return;
    }
    Alert.alert(messages.discardTitle, messages.discardHint, [
      { text: messages.keep, style: "cancel" },
      {
        text: messages.discard,
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });
  function open(next: Picker) {
    if (isSubmitting) return;
    Keyboard.dismiss();
    if (next === "payers" && !total) {
      setError("amount", { message: messages.invalidAmount }, { shouldFocus: true });
      return;
    }
    if (next === "payers") clearErrors("amount");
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
    const activeIds = await refreshMembers();
    if (!activeIds) return setIssue(messages.failed);
    const issue = checkParticipants(participantIds, activeIds);
    if (issue) return setIssue(issue);
    const result = checkPayments(totalPaise, payers, activeIds);
    if (!result.payments) return setIssue(result.error);
    setReview({
      ledgerId,
      title,
      totalPaise,
      date,
      note,
      currency: "INR",
      category,
      participantIds,
      payments: result.payments,
    });
  });
  return {
    control,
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
    edit: () => setReview(null),
    chooseCategory: (value: Category) => {
      setCategory(value);
      apply();
    },
    chooseParticipants: (ids: string[]) => {
      setParticipants(ids);
      apply();
    },
    choosePayers: (value: Payers) => {
      setPayers(value);
      apply();
    },
  };
}
