import { skipToken, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  fetchPayment,
  fetchPayments,
  type PaymentRejection,
  type PaymentResult,
} from "@/features/split/settlements/services/settlements.service";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";
import type { Cursor, Scope } from "@/features/split/settlements/settlements.schemas";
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
    staleTime: 0,
  });
}

export function usePayment(paymentId: string) {
  const userId = useSplitUser()?.id;
  return useQuery({
    queryKey: ["split", userId, "payment", paymentId],
    queryFn: userId ? ({ signal }) => fetchPayment(userId, paymentId, signal) : skipToken,
    staleTime: 0,
  });
}

/** `uncertain` means no answer arrived, so only the identical request is safe to retry. */
export function usePaymentAction() {
  const { run, busy, failed: uncertain } = useSplitAction();
  const [rejection, setRejection] = useState<PaymentRejection | null>(null);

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
