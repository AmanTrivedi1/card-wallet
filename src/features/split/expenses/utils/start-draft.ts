import type {
  Expense,
  ExpenseFormValues,
  Frequency,
} from "@/features/split/expenses/expenses.schemas";
import type {
  Category,
  ExpenseDraft,
  Member,
  Payers,
  SplitRule,
} from "@/features/split/expenses/expenses.types";
import { toTripDate } from "@/features/split/groups/utils/trip-date";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { EQUAL_SPLIT, needsReview } from "./allocate-shares";
import { toAmountInput } from "./payments";

export type DraftStart = {
  values: ExpenseFormValues;
  type: ExpenseDraft["type"];
  category: Category;
  participantIds: string[];
  payers: Payers;
  lender: string;
  rule: SplitRule;
  requiresReview: boolean;
  source?: string;
  repeat: Frequency | null;
};

export function startNewDraft(
  members: Member[],
  userId: string,
  defaultRule: SplitRule | null,
  purchase?: PurchaseDraft,
): DraftStart {
  const participantIds = members.map((member) => member.id);
  return {
    values: purchase?.values ?? { title: "", amount: "", note: "", date: toTripDate(new Date()) },
    type: "purchase",
    category: purchase?.category ?? "other",
    participantIds,
    payers: { mode: "single", id: userId },
    lender: userId,
    rule: defaultRule ?? EQUAL_SPLIT,
    requiresReview: !!defaultRule && needsReview(defaultRule, participantIds),
    source: purchase?.source,
    repeat: null,
  };
}

export function startEditDraft(expense: Expense, members: Member[], userId: string): DraftStart {
  const { method, split_expense_payers: payments, split_expense_shares: shares } = expense;
  const isActive = (id: string | null): id is string => members.some((member) => member.id === id);
  const values: Record<string, string> = {};
  const participantIds: string[] = [];
  for (const { member_id: id, allocation_input: input } of shares) {
    if (!isActive(id)) continue;
    participantIds.push(id);
    if (method !== "equal") values[id] = method === "shares" ? String(input) : toAmountInput(input);
  }
  const payerIds = payments.map((payment) => payment.member_id).filter(isActive);
  const [firstPayer = userId] = payerIds;
  return {
    values: {
      title: expense.title,
      amount: toAmountInput(expense.total_minor),
      note: expense.note,
      date: expense.occurred_on,
    },
    type: expense.type === "iou" ? "iou" : "purchase",
    category: expense.category,
    participantIds,
    payers:
      payments.length === 1
        ? { mode: "single", id: firstPayer }
        : {
            mode: "multiple",
            amounts: Object.fromEntries(
              payments.flatMap(({ member_id: id, amount_minor: amount }) =>
                isActive(id) ? [[id, toAmountInput(amount)]] : [],
              ),
            ),
          },
    lender: firstPayer,
    rule: { method, values },
    requiresReview: participantIds.length !== shares.length || payerIds.length !== payments.length,
    repeat: expense.split_recurring?.frequency ?? null,
  };
}
