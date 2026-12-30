import { useState } from "react";
import { Keyboard } from "react-native";
import { randomUUID } from "expo-crypto";
import { useForm } from "react-hook-form";
import { usePreventRemove } from "expo-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { toAmountInput } from "@/features/split/shared/money";
import type { Rejection } from "@/features/split/shared/rejection";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useBalances } from "@/features/split/balances/hooks/use-balances";
import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import {
  outstandingPayments,
  type Outstanding,
} from "@/features/split/settlements/utils/settlements";
import {
  paymentForm,
  type Cursor,
  type PaymentForm,
  type ReviewedPayment,
  type Scope,
  type Target,
} from "@/features/split/settlements/settlements.schemas";
import {
  fetchPayment,
  fetchPayments,
  recordPayment,
  reversePayment,
  type PaymentEntry,
  type PaymentResult,
} from "@/features/split/settlements/services/settlements.service";

const PAGE_SIZE = 30;
export function usePaymentHistory(scope: Scope) {
  const userId = useSplitUser()?.id;
  return useInfiniteQuery({
    queryKey: ["split", userId, "payments", scope],
    initialPageParam: null as Cursor | null,
    queryFn: userId
      ? ({ pageParam, signal }) => fetchPayments(userId, scope, pageParam, signal)
      : skipToken,
    getNextPageParam: (page) => (page.length === PAGE_SIZE ? page.at(-1) : undefined),
  });
}

export function usePayment(paymentId: string) {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "payment", paymentId],
    queryFn: userId ? ({ signal }) => fetchPayment(userId, paymentId, signal) : skipToken,
  });
}

export function useSettlementList(scope: Scope) {
  const { data, isPending, isError, isFetching, refetch } = useBalances();
  const payments = data ? outstandingPayments(data.friends, scope) : [];
  const totals = scope.groupId
    ? data?.groups.get(scope.groupId)
    : scope.friendId
      ? data?.friends.get(scope.friendId)
      : data?.totals;
  const isUnavailable =
    !totals || totals.some((row) => ("ledger" in row ? !row.ledger.available : !row.available));

  return {
    toPay: payments.filter(({ amount }) => amount < 0),
    toReceive: payments.filter(({ amount }) => amount > 0),
    isEmpty: !payments.length,
    isPending,
    hasFailed: isError || isUnavailable,
    isRetrying: isFetching,
    retry: () => void refetch(),
  };
}

export function useOutstandingPayment({ ledgerId, friendId, currency }: Target) {
  const { data, isPending, refetch } = useBalances();
  const payment =
    data &&
    outstandingPayments(data.friends, { friendId }).find(
      (row) => row.ledgerId === ledgerId && row.currency === currency,
    );
  return { payment, isPending, isUnavailable: !data, retry: () => void refetch() };
}

export function usePaymentAction(refetch?: () => Promise<unknown>) {
  const { run, busy, failed: uncertain } = useSplitAction(refetch);
  const [rejection, setRejection] = useState<Rejection | null>(null);

  async function submit(action: (userId: string, signal: AbortSignal) => Promise<PaymentResult>) {
    setRejection(null);
    const result = await run(action);
    if (!result) return;
    if (result.ok) return result.id;
    setRejection(result.error);
  }

  return {
    submit,
    busy,
    uncertain,
    rejection,
    error: uncertain ? messages.uncertain : rejection && messages.rejections[rejection],
    clearRejection: () => setRejection(null),
  };
}

export function usePaymentEditor(current: Outstanding | undefined, onSaved: (id: string) => void) {
  // Freeze the reviewed balance through Realtime refreshes and uncertain retries.
  const [payment] = useState(current);
  const [preview, setPreview] = useState<PaymentEntry | null>(null);
  const [isReminding, setIsReminding] = useState(false);
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const { submit, busy, uncertain, rejection, error, clearRejection } = usePaymentAction();
  const max = Math.abs(payment?.amount ?? 0);
  const currency = payment?.currency ?? "INR";
  const { control, handleSubmit } = useForm<PaymentForm, unknown, ReviewedPayment>({
    resolver: zodResolver(paymentForm(max, currency)),
    defaultValues: { amount: toAmountInput(max, currency), method: "cash" },
  });
  const hasChanged =
    !current ||
    current.revision !== payment?.revision ||
    current.amount !== payment?.amount ||
    rejection === "changed";
  const mustReview = !payment || (hasChanged && !busy && !uncertain);

  function edit() {
    clearRejection();
    setPreview(null);
  }

  usePreventRemove(!isLeaving && !mustReview && (isReminding || !!preview), (attempt) => {
    if (busy) return;
    if (isReminding) {
      setIsReminding(false);
      return;
    }
    if (!uncertain) {
      edit();
      return;
    }
    askToLeave(attempt);
  });

  const review = handleSubmit((values) => {
    if (!payment) return;
    Keyboard.dismiss();
    setPreview({ payment, ...values, requestId: randomUUID() });
  });
  async function confirm() {
    if (!preview) return;
    const id = await submit((userId, signal) => recordPayment(userId, preview, signal));
    if (id) onSaved(id);
  }

  return {
    payment: mustReview ? undefined : payment,
    preview,
    amount: preview?.amount ?? max,
    control,
    review,
    edit,
    confirm,
    isReminding,
    setIsReminding,
    busy,
    uncertain,
    error,
    leaveSheet,
  };
}

export function useReversePayment(paymentId: string, userId: string) {
  const { data: payment, refetch } = usePayment(paymentId);
  const canReverse =
    !!payment &&
    payment.status !== "reversed" &&
    (payment.sender_id === userId || payment.recipient_id === userId);
  const { submit, busy, error } = usePaymentAction(refetch);
  const reverse = () => submit((userId, signal) => reversePayment(userId, paymentId, signal));
  return { reverse, canReverse, busy, error };
}
