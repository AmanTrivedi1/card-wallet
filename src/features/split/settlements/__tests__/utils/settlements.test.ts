import type { Ledger } from "@/features/split/balances/balances.schemas";
import { buildBalances } from "@/features/split/balances/utils/balances";
import { paymentForm, type Receipt } from "@/features/split/settlements/settlements.schemas";
import {
  outstandingPayments,
  paymentParties,
  receiptTitle,
  reminderMessage,
} from "@/features/split/settlements/utils/settlements";

const trip: Ledger = {
  id: "trip",
  kind: "group",
  name: "Trip",
  currency: "INR",
  available: true,
  revision: 2,
  expense_count: 1,
  simplify_debts: false,
  members: [
    { id: "a", name: "A", net: -80000 },
    { id: "b", name: "B", net: 80000 },
  ],
  debts: [{ from: "a", to: "b", amount: 80000 }],
};

it("keeps the same payment direction for the sender and recipient", () => {
  for (const user of ["a", "b"]) {
    const [payment] = outstandingPayments(buildBalances([trip], user).friends, { groupId: "trip" });
    expect(paymentParties(user, payment)).toEqual({ sender: "a", recipient: "b" });
    expect(payment.amount).toBe(user === "a" ? -80000 : 80000);
  }
});

it("keeps direct repayments separate from groups and excludes settled and unavailable balances", () => {
  const direct: Ledger = { ...trip, id: "direct", kind: "direct" };
  const settled = {
    ...trip,
    id: "settled",
    members: trip.members.map((m) => ({ ...m, net: 0 })),
    debts: [],
  };
  const friends = buildBalances(
    [direct, trip, settled, { ...trip, id: "other", available: false }],
    "a",
  ).friends;
  expect(outstandingPayments(friends, { friendId: "b" }).map((p) => p.ledgerId)).toEqual([
    "direct",
    "trip",
  ]);
  expect(outstandingPayments(friends, { groupId: "trip" }).map((p) => p.ledgerId)).toEqual([
    "trip",
  ]);
  expect(outstandingPayments(friends, { friendId: "c" })).toEqual([]);
});

it("offers one payment per currency in the same group", () => {
  const { friends } = buildBalances([trip, { ...trip, currency: "USD" }], "a");
  expect(outstandingPayments(friends, { groupId: "trip" }).map((p) => p.currency)).toEqual([
    "INR",
    "USD",
  ]);
});

it("accepts partial and exact repayments in paise without rounding", () => {
  const form = paymentForm(80000, "INR");
  expect(form.parse({ amount: "0.29", method: "cash" }).amount).toBe(29);
  expect(form.parse({ amount: "800.00", method: "bank" }).amount).toBe(80000);
  for (const amount of ["0", "-1", "1.001", "800.01", "1e2", ""]) {
    expect(form.safeParse({ amount, method: "cash" }).success).toBe(false);
  }
});

it("names the group in a reminder only for a group balance", () => {
  const [payment] = outstandingPayments(buildBalances([trip], "b").friends, {});
  expect(reminderMessage(payment)).toBe(
    "Hi A, a quick reminder about the ₹800 balance for Trip. Thanks!",
  );
  expect(reminderMessage({ ...payment, groupName: null })).toBe(
    "Hi A, a quick reminder about the ₹800 balance. Thanks!",
  );
});

it("labels the viewer and deleted accounts on a receipt", () => {
  const receipt: Receipt = {
    id: "payment",
    group_name: null,
    sender_id: "a",
    recipient_id: null,
    sender: "A",
    recipient: null,
    amount_minor: 100,
    currency: "INR",
    method: "cash",
    status: "confirmed",
    created_at: "2026-12-20T10:00:00Z",
  };
  expect(receiptTitle(receipt, "a")).toBe("You → Former member");
  expect(receiptTitle(receipt, "b")).toBe("A → Former member");
});
