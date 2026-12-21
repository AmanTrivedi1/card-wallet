import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { StatusScreen } from "@/components/ui/status-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import { useExpense } from "@/features/split/expenses/hooks/use-expenses";
import { formatAmount } from "@/features/split/expenses/utils/payments";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useMembers } from "@/features/split/invitations/hooks/use-invitations";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";
import { ExpenseSummary } from "./expense-summary";

export type ExpenseDetailsProps = { id: string; userId: string };
export function ExpenseDetails({ id, userId }: ExpenseDetailsProps) {
  const query = useExpense(id);
  const entry = query.data;
  const members = useMembers(entry?.ledger_id);
  if (
    query.isPending ||
    !query.isFetchedAfterMount ||
    (entry && (members.isPending || !members.isFetchedAfterMount))
  )
    return <StatusScreen loading message={messages.loadingExpense} />;
  if (!entry || !members.data?.length || query.isError || members.isError)
    return (
      <StatusScreen
        message={messages.unavailableExpense}
        action={{ label: messages.back, href: "/split" }}
      >
        <Button
          title={messages.retry}
          onPress={() => {
            void query.refetch();
            if (entry) void members.refetch();
          }}
        />
      </StatusScreen>
    );
  const names = new Map(members.data.map((member) => [member.user_id, member.display_alias]));
  function name(memberId: string | null) {
    if (memberId === userId) return messages.you;
    return (memberId && names.get(memberId)) || GROUP_MESSAGES.formerMember;
  }
  const payments = entry.split_expense_payers;
  const shares = entry.split_expense_shares;
  const iou = entry.type === "iou";
  return (
    <FormScreen sensitive contentClassName="gap-4">
      <ExpenseHeading title={messages.expense + " "} accent={messages.details} />
      <ExpenseSummary
        title={entry.title}
        total={entry.total_minor}
        date={entry.occurred_on}
        paid={payments.find((item) => item.member_id === userId)?.amount_minor ?? 0}
        owed={shares.find((item) => item.member_id === userId)?.amount_minor ?? 0}
      />
      <Text className="font-body text-sm text-muted-foreground">
        {messages.categories[entry.category]} · {iou ? messages.iou : messages.labels[entry.method]}
      </Text>
      {entry.note ? <Text className="font-body text-md text-foreground">{entry.note}</Text> : null}
      <FieldLabel label={iou ? messages.lender : messages.payers} />
      <View className="rounded-xl border border-border bg-card px-4">
        {payments.map((item) => (
          <ExpenseRow
            key={item.id}
            title={name(item.member_id)}
            detail={formatAmount(item.amount_minor)}
          />
        ))}
      </View>
      <FieldLabel label={iou ? messages.borrower : messages.participants} />
      <View className="rounded-xl border border-border bg-card px-4">
        {shares.map((item) => (
          <ExpenseRow
            key={item.id}
            title={name(item.member_id)}
            detail={formatAmount(item.amount_minor)}
          />
        ))}
      </View>
    </FormScreen>
  );
}
