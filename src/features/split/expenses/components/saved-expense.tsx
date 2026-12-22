import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import type { Member } from "@/features/split/expenses/expenses.types";
import { useExpense } from "@/features/split/expenses/hooks/use-expenses";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";

export type SavedExpenseView = {
  entry: Expense;
  userId: string;
  members: Member[];
  nameOf: (memberId: string | null) => string;
  isStale: boolean;
  retry: () => void;
};
export type SavedExpenseProps = {
  id: string;
  userId: string;
  children: (view: SavedExpenseView) => ReactNode;
};

export function SavedExpense({ id, userId, children }: SavedExpenseProps) {
  const query = useExpense(id);
  const entry = query.data;
  const people = useMembers(entry?.ledger_id);
  function retry() {
    void query.refetch();
    if (entry) void people.refetch();
  }
  if (
    query.isPending ||
    !query.isFetchedAfterMount ||
    (entry && (people.isPending || !people.isFetchedAfterMount))
  )
    return <StatusScreen loading message={messages.loadingExpense} />;
  if (!entry || !people.data?.length)
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      >
        <Button title={messages.retry} onPress={retry} />
      </StatusScreen>
    );
  const members = people.data.map((member) => ({
    id: member.user_id,
    name: member.user_id === userId ? messages.you : member.display_alias,
  }));
  return children({
    entry,
    userId,
    members,
    nameOf: (memberId) =>
      members.find((member) => member.id === memberId)?.name ?? GROUP_MESSAGES.formerMember,
    isStale: query.isError || people.isError,
    retry,
  });
}
