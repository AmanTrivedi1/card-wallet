import { Text, View } from "react-native";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Member, ExpenseDraft } from "@/features/split/expenses/expenses.types";
import { formatAmount } from "@/features/split/expenses/utils/payments";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";

export type ExpenseReviewProps = {
  draft: ExpenseDraft;
  members: Member[];
  ledgerName: string;
  onEdit: () => void;
};
export function ExpenseReview({ draft, members, ledgerName, onEdit }: ExpenseReviewProps) {
  const names = new Map(members.map((member) => [member.id, member.name]));
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{ title: messages.edit, onPress: onEdit }}
    >
      <ExpenseHeading title={messages.review} accent={messages.splitTitle} />
      <View className="gap-2 rounded-xl border border-border bg-card p-4">
        <FieldLabel label={messages.total} />
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          className="font-display text-display-md text-foreground"
        >
          {formatAmount(draft.totalPaise)}
        </Text>
        <Text className="font-body-semibold text-md text-foreground">{draft.title}</Text>
        <Text className="font-body text-sm text-muted-foreground">
          {messages.categories[draft.category]} · {draft.date} · {draft.currency}
        </Text>
        {draft.note ? (
          <Text className="font-body text-sm text-foreground">{draft.note}</Text>
        ) : null}
      </View>
      <FieldLabel label={messages.payers} />
      <View className="rounded-xl border border-border bg-card px-4">
        {draft.payments.map((payment) => (
          <ExpenseRow
            key={payment.id}
            title={names.get(payment.id) ?? messages.stale}
            detail={formatAmount(payment.paise)}
          />
        ))}
      </View>
      <FieldLabel label={messages.participants + " · " + ledgerName} />
      <View className="rounded-xl border border-border bg-card px-4">
        {members
          .filter((member) => draft.participantIds.includes(member.id))
          .map((member) => (
            <ExpenseRow key={member.id} title={member.name} />
          ))}
      </View>
      <Text className="font-body text-sm text-muted-foreground">{messages.draft}</Text>
    </FormScreen>
  );
}
