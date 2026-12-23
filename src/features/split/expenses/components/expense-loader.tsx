import { ExpenseForm } from "./expense-form";
import { DefaultSplit } from "./default-split";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { useExpenseLedger } from "@/features/split/expenses/hooks/use-expenses";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseLoaderProps = {
  ledgerId: string;
  groupName?: string;
  userId: string;
  defaults?: boolean;
  original?: Expense;
  purchase?: PurchaseDraft;
};

export function ExpenseLoader({
  ledgerId,
  groupName,
  userId,
  defaults,
  original,
  purchase,
}: ExpenseLoaderProps) {
  const ledger = useExpenseLedger({ ledgerId, userId, groupName, defaults });
  if (ledger.status === "loading") return <StatusScreen loading message={messages.loading} />;
  if (ledger.status === "failed")
    return (
      <StatusScreen message={messages.failed} action={{ label: messages.back, href: "/split" }}>
        <Button title={messages.retry} onPress={ledger.retry} loading={ledger.isRetrying} />
      </StatusScreen>
    );
  if (ledger.status === "unavailable")
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  const { settings, members } = ledger;
  if (defaults) return <DefaultSplit ledgerId={ledgerId} members={members} settings={settings} />;
  return (
    <ExpenseForm
      direct={ledger.isDirect}
      defaultRule={settings.default_split}
      lastCurrency={ledger.lastCurrency}
      original={original}
      purchase={purchase}
      ledgerId={ledgerId}
      ledgerName={ledger.name}
      userId={userId}
      members={members}
      refreshMembers={ledger.refreshMembers}
    />
  );
}
