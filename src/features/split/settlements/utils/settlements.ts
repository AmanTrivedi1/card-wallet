import { formatMoney } from "@/features/split/shared/money";
import type { Currency } from "@/features/split/shared/currencies";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Breakdown } from "@/features/split/balances/utils/balances";
import type { Receipt, Scope } from "@/features/split/settlements/settlements.schemas";
import { SETTLEMENT_MESSAGES as messages } from "@/features/split/settlements/settlements.messages";

export type Outstanding = {
  ledgerId: string;
  revision: number;
  currency: Currency;
  groupName: string | null;
  friendId: string;
  name: string;
  amount: number;
};

export function outstandingPayments(friends: Map<string, Breakdown[]>, scope: Scope) {
  const payments: Outstanding[] = [];
  for (const [friendId, rows] of friends) {
    if (scope.friendId && scope.friendId !== friendId) continue;
    for (const { ledger, amount } of rows) {
      if (scope.groupId && scope.groupId !== ledger.id) continue;
      if (!ledger.available || !amount) continue;
      const member = ledger.members.find((person) => person.id === friendId);
      if (member)
        payments.push({
          friendId,
          name: member.name,
          amount,
          ledgerId: ledger.id,
          groupName: ledger.kind === "group" ? ledger.name : null,
          revision: ledger.revision,
          currency: ledger.currency,
        });
    }
  }
  return payments;
}

export function paymentParties(userId: string, payment: Outstanding) {
  return payment.amount < 0
    ? { sender: userId, recipient: payment.friendId }
    : { sender: payment.friendId, recipient: userId };
}

export function paymentDirection({ amount, name }: Outstanding) {
  return (amount < 0 ? [GROUP_MESSAGES.you, name] : [name, GROUP_MESSAGES.you]).join(" → ");
}

export function reminderMessage({ name, amount, currency, groupName }: Outstanding) {
  const balance = formatMoney(amount, currency);
  return groupName
    ? messages.groupReminder(name, balance, groupName)
    : messages.directReminder(name, balance);
}

export function receiptTitle(receipt: Receipt, userId: string | undefined) {
  const label = (id: string | null, name: string | null) =>
    id && id === userId ? GROUP_MESSAGES.you : (name ?? GROUP_MESSAGES.formerMember);
  return (
    label(receipt.sender_id, receipt.sender) +
    " → " +
    label(receipt.recipient_id, receipt.recipient)
  );
}
