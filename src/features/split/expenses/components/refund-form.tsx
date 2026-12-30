import { Text } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { LeaveSheet } from "@/features/split/shared/leave-sheet";
import type { Expense } from "@/features/split/expenses/expenses.schemas";
import { useRefundForm } from "@/features/split/expenses/hooks/use-expenses";
import type { Member, Payment } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type RefundFormProps = { original: Expense; members: Member[]; remaining: Payment[] };
export function RefundForm({ original, members, remaining }: RefundFormProps) {
  const { currency } = original;
  const { control, limit, shares, receiverId, isLocked, uncertain, error, ...form } = useRefundForm(
    original,
    remaining,
  );
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: uncertain ? messages.retry : messages.recordRefund,
        loading: form.saving,
        onPress: form.submit,
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader back="/split" title={messages.refundTitle} accent={messages.refundAccent} />
      <FieldLabel label={messages.original} />
      <Card variant="list">
        <ExpenseRow
          title={original.title}
          detail={formatMoney(original.total_minor, currency) + " · " + original.occurred_on}
        />
      </Card>
      <FormField control={control} name="amount" label={messages.refunded}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.refunded}
            editable={!isLocked}
            keyboardType="decimal-pad"
            placeholder={formatMoney(0, currency)}
          />
        )}
      </FormField>
      <Text className="type-description text-muted-foreground">
        {formatMoney(limit, currency)} {messages.remainingRefund}
      </Text>
      <FieldLabel label={messages.receiver} />
      <Card variant="list">
        {members.map((member) => (
          <ExpenseRow
            key={member.id}
            title={member.name}
            selected={member.id === receiverId}
            onPress={() => form.selectReceiver(member.id)}
          />
        ))}
      </Card>
      {shares.length > 0 && (
        <>
          <FieldLabel label={messages.shareCuts} />
          <Card variant="list">
            {shares.map((share) => (
              <ExpenseRow
                key={share.id}
                title={members.find((member) => member.id === share.id)?.name ?? messages.stale}
                detail={formatMoney(share.paise, currency)}
              />
            ))}
          </Card>
        </>
      )}
      <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
        {messages.refundNote}
      </Text>
      <LeaveSheet sheet={form.leaveSheet} message={messages.refundLeaveHint} />
    </FormScreen>
  );
}
