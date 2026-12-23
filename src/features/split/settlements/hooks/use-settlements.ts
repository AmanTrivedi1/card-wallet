import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  fetchPayment,
  fetchPayments,
  recordPayment,
  reversePayment,
  type PaymentEntry,
  type PaymentResult,
} from "@/features/split/settlements/services/settlements.service";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import type { Cursor, Scope } from "@/features/split/settlements/settlements.schemas";
import type { Rejection } from "@/features/split/shared/rejection";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useSplitUser } from "@/features/split/shared/use-split-user";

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

export function useRecordPayment() {
  const { submit, ...state } = usePaymentAction();
  const record = (entry: PaymentEntry) =>
    submit((userId, signal) => recordPayment(userId, entry, signal));
  return { ...state, record };
}

export function useReversePayment(paymentId: string) {
  const { refetch } = usePayment(paymentId);
  const { submit, busy, error } = usePaymentAction(refetch);
  const reverse = () => submit((userId, signal) => reversePayment(userId, paymentId, signal));
  return { reverse, busy, error };
}
