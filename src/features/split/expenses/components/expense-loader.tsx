import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { ExpenseForm } from "./expense-form";

export type ExpenseLoaderProps = { ledgerId: string; groupName?: string; userId: string };

export function ExpenseLoader({ ledgerId, groupName, userId }: ExpenseLoaderProps) {
  const query = useMembers(ledgerId);
  if (query.isPending || !query.isFetchedAfterMount)
    return <StatusScreen loading message={messages.loading} />;
  if (!query.data)
    return (
      <StatusScreen message={messages.failed} action={{ label: messages.back, href: "/split" }}>
        <Button
          title={messages.retry}
          onPress={() => void query.refetch()}
          loading={query.isFetching}
        />
      </StatusScreen>
    );
  const members = query.data.map((member) => ({
    id: member.user_id,
    name: member.user_id === userId ? messages.you : member.display_alias,
  }));
  const isDirect =
    query.data.length === 2 && query.data.every((member) => member.role === "member");
  const friend = isDirect ? members.find((member) => member.id !== userId) : undefined;
  const name = groupName ?? friend?.name;
  if (!name || !members.some((member) => member.id === userId))
    return (
      <StatusScreen
        message={messages.unavailable}
        action={{ label: messages.back, href: "/split" }}
      />
    );
  async function refreshMembers() {
    const result = await query.refetch();
    if (result.isError || !result.data) return null;
    return result.data.map((member) => member.user_id);
  }
  return (
    <ExpenseForm
      ledgerId={ledgerId}
      ledgerName={name}
      userId={userId}
      members={members}
      refreshMembers={refreshMembers}
    />
  );
}
