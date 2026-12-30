import { Text } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ExpenseSummary } from "./expense-summary";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { ExpenseDraft, Member } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ExpenseReviewProps = {
  draft: ExpenseDraft;
  members: Member[];
  userId: string;
  ledgerName: string;
  onEdit: () => void;
  onSave: () => void;
  saving: boolean;
  error: string;
  uncertain: boolean;
};
export function ExpenseReview({
  draft,
  members,
  userId,
  ledgerName,
  onEdit,
  onSave,
  saving,
  error,
  uncertain,
}: ExpenseReviewProps) {
  const names = new Map(members.map((member) => [member.id, member.name]));
  const iou = draft.type === "iou";
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: iou ? messages.saveIou : messages.save,
        onPress: onSave,
        loading: saving,
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader
        back="/split"
        title={messages.review}
        accent={iou ? messages.iou : messages.splitTitle}
      />
      <ExpenseSummary
        title={draft.title}
        total={draft.totalPaise}
        currency={draft.currency}
        date={draft.date}
        paid={draft.payments.find((p) => p.id === userId)?.paise ?? 0}
        owed={draft.shares.find((s) => s.id === userId)?.paise ?? 0}
      />
      <Text className="type-description text-muted-foreground">
        {ledgerName} · {messages.categories[draft.category]} ·{" "}
        {iou ? messages.iou : messages.labels[draft.method]}
      </Text>
      {draft.note ? <Text className="type-body text-foreground">{draft.note}</Text> : null}
      <FieldLabel label={iou ? messages.lender : messages.payers} />
      <Card variant="list">
        {draft.payments.map((payment) => (
          <ExpenseRow
            key={payment.id}
            title={names.get(payment.id) ?? messages.stale}
            detail={formatMoney(payment.paise, draft.currency)}
          />
        ))}
      </Card>
      <FieldLabel label={iou ? messages.borrower : messages.participants} />
      <Card variant="list">
        {draft.shares.map((share) => (
          <ExpenseRow
            key={share.id}
            title={names.get(share.id) ?? messages.stale}
            detail={formatMoney(share.paise, draft.currency)}
          />
        ))}
      </Card>
      <Text className="type-description text-muted-foreground">{messages.disclosure}</Text>
      {!uncertain && (
        <Button variant="link" disabled={saving} title={messages.edit} onPress={onEdit} />
      )}
    </FormScreen>
  );
}
