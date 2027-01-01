import { z } from "zod";
import { useLocalSearchParams } from "expo-router";
import { StatusScreen } from "@/components/ui/status-screen";
import { useSplitUser } from "@/features/split/shared/use-split-user";
import { GroupLoader } from "@/features/split/groups/components/group-loader";
import { findReceiptDraft } from "@/features/split/purchases/utils/shared-receipt";
import { ExpenseLoader } from "@/features/split/expenses/components/expense-loader";
import { PurchaseLoader } from "@/features/split/purchases/components/purchase-loader";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { ExpenseFormSkeleton } from "@/features/split/expenses/components/expense-form-skeleton";
import { DefaultSplitSkeleton } from "@/features/split/expenses/components/default-split-skeleton";
import {
  toPurchaseDraft,
  type PurchaseDraft,
} from "@/features/split/purchases/utils/card-purchases";

export default function NewExpenseScreen() {
  const user = useSplitUser();
  const { groupId, friendLedgerId, defaults, purchase } = useLocalSearchParams();
  const id = z.uuid().safeParse(groupId ?? friendLedgerId);
  if (!user) return null;
  if (!id.success)
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  const key = user.id + id.data;
  const skeleton =
    defaults === "1" ? <DefaultSplitSkeleton /> : <ExpenseFormSkeleton hasRepeat={!purchase} />;
  const renderExpense = (draft?: PurchaseDraft) =>
    groupId ? (
      <GroupLoader groupId={id.data} skeleton={skeleton}>
        {(group) => (
          <ExpenseLoader
            key={key}
            userId={user.id}
            ledgerId={group.id}
            groupName={group.name}
            defaults={defaults === "1"}
            purchase={draft}
          />
        )}
      </GroupLoader>
    ) : (
      <ExpenseLoader key={key} userId={user.id} ledgerId={id.data} purchase={draft} />
    );
  if (!purchase) return renderExpense();
  const receipt = findReceiptDraft(purchase);
  if (receipt) return renderExpense(receipt);
  return (
    <PurchaseLoader
      source={purchase}
      skeleton={<ExpenseFormSkeleton isDirect={!groupId} hasRepeat={false} />}
    >
      {(item) => renderExpense(toPurchaseDraft(item))}
    </PurchaseLoader>
  );
}
