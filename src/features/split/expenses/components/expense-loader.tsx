import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { useLedgerSettings } from "@/features/split/expenses/hooks/use-expenses";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import type { PurchaseDraft } from "@/features/split/purchases/utils/card-purchases";
import { DefaultSplit } from "./default-split";
import { ExpenseForm } from "./expense-form";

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
  const settings = useLedgerSettings(ledgerId);
  const query = useMembers(ledgerId);
  if (
    settings.isPending ||
    !settings.isFetchedAfterMount ||
    query.isPending ||
    !query.isFetchedAfterMount
  )
    return <StatusScreen loading message={messages.loading} />;
  if (!query.data || settings.data === undefined)
    return (
      <StatusScreen message={messages.failed} action={{ label: messages.back, href: "/split" }}>
        <Button
          title={messages.retry}
          onPress={() => {
            void query.refetch();
            void settings.refetch();
          }}
          loading={query.isFetching || settings.isFetching}
        />
      </StatusScreen>
    );
  const members = query.data.map((member) => ({
    id: member.user_id,
    name: member.user_id === userId ? messages.you : member.display_alias,
  }));
  const isDirect = settings.data?.kind === "direct" && members.length === 2;
  const friend = isDirect ? members.find((member) => member.id !== userId) : undefined;
  const name = groupName ?? friend?.name;
  if (
    !settings.data ||
    (defaults && settings.data.kind !== "group") ||
    !name ||
    !members.some((member) => member.id === userId)
  )
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  if (defaults)
    return <DefaultSplit ledgerId={ledgerId} members={members} settings={settings.data} />;
  async function refreshMembers() {
    const [current, result] = await Promise.all([settings.refetch(), query.refetch()]);
    if (result.isError || !result.data || current.isError || !current.data) return null;
    return { ids: result.data.map((member) => member.user_id), revision: current.data.revision };
  }
  return (
    <ExpenseForm
      direct={isDirect}
      defaultRule={settings.data.default_split}
      lastCurrency={settings.data.split_expenses[0]?.currency ?? "INR"}
      original={original}
      purchase={purchase}
      ledgerId={ledgerId}
      ledgerName={name}
      userId={userId}
      members={members}
      refreshMembers={refreshMembers}
    />
  );
}
