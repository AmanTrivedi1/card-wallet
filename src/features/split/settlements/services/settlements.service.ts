import { z } from "zod";
import {
  receiptSchema,
  type Cursor,
  type Method,
  type Scope,
} from "@/features/split/settlements/settlements.schemas";
import { paymentParties, type Outstanding } from "@/features/split/settlements/utils/settlements";
import { request } from "@/features/split/shared/request";
import { supabase } from "@/lib/supabase";

export type PaymentEntry = {
  payment: Outstanding;
  amount: number;
  method: Method;
  requestId: string;
};

export type PaymentRejection = "changed" | "invalid" | "unavailable";
export type PaymentResult = { ok: true; id: string } | { ok: false; error: PaymentRejection };

/** The server refused, so nothing was saved. Any other failure leaves the outcome unknown. */
function toRejection(code: string | undefined): PaymentRejection | null {
  if (code === "PT409" || code === "23505") return "changed";
  if (code === "42501") return "unavailable";
  if (code?.startsWith("22") || code?.startsWith("23")) return "invalid";
  return null;
}

export async function recordPayment(
  userId: string,
  entry: PaymentEntry,
  signal: AbortSignal,
): Promise<PaymentResult> {
  const { payment, amount, method, requestId } = entry;
  const { sender, recipient } = paymentParties(userId, payment);
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("record_settlement", {
        p_user: userId,
        p_request: requestId,
        p_ledger: payment.ledgerId,
        p_revision: payment.revision,
        p_sender: sender,
        p_recipient: recipient,
        p_currency: payment.currency,
        p_amount: amount,
        p_method: method,
      })
      .abortSignal(s),
  );
  if (error) {
    const rejection = toRejection(error.code);
    if (rejection) return { ok: false, error: rejection };
    throw new Error("Payment failed");
  }
  return { ok: true, id: z.uuid().parse(data) };
}

export async function reversePayment(
  userId: string,
  id: string,
  signal: AbortSignal,
): Promise<PaymentResult> {
  const { error } = await request(signal, (s) =>
    supabase.rpc("reverse_settlement", { p_user: userId, p_payment: id }).abortSignal(s),
  );
  if (error) {
    const rejection = toRejection(error.code);
    if (rejection) return { ok: false, error: rejection };
    throw new Error("Reversal failed");
  }
  return { ok: true, id };
}

async function fetchReceipts(
  userId: string,
  filter: Scope & { paymentId?: string },
  cursor: Cursor | null,
  signal: AbortSignal,
) {
  const { data, error } = await request(signal, (s) =>
    supabase
      .rpc("split_payment_history", {
        p_user: userId,
        p_group: filter.groupId ?? null,
        p_friend: filter.friendId ?? null,
        p_payment: filter.paymentId ?? null,
        p_before: cursor?.created_at ?? null,
        p_id: cursor?.id ?? null,
      })
      .abortSignal(s),
  );
  if (error) throw new Error("Payments unavailable");
  return receiptSchema.array().parse(data);
}

export function fetchPayments(
  userId: string,
  scope: Scope,
  cursor: Cursor | null,
  signal: AbortSignal,
) {
  return fetchReceipts(userId, scope, cursor, signal);
}

export async function fetchPayment(userId: string, paymentId: string, signal: AbortSignal) {
  const [receipt] = await fetchReceipts(userId, { paymentId }, null, signal);
  return receipt ?? null;
}
