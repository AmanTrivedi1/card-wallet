import { router } from "expo-router";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Check } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ExpenseSummary } from "./expense-summary";
import { AccentText } from "@/components/ui/accent-text";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { formatMoney } from "@/features/split/shared/money";
import { ScreenHeader } from "@/components/ui/screen-header";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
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
  savedId: string;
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
  savedId,
  uncertain,
}: ExpenseReviewProps) {
  const { colors } = useTheme();
  const names = new Map(members.map((member) => [member.id, member.name]));
  const iou = draft.type === "iou";
  const editing = !!draft.expenseId;
  const saveLabel = iou ? messages.saveIou : messages.save;
  const subject = iou ? messages.iou : messages.splitTitle;
  function viewSaved() {
    const details = {
      pathname: "/split/expenses/[expenseId]",
      params: { expenseId: savedId },
    } as const;
    if (editing) router.dismissTo(details);
    else router.replace(details);
  }
  const summary = (
    <ExpenseSummary
      title={draft.title}
      total={draft.totalPaise}
      currency={draft.currency}
      date={draft.date}
      paid={draft.payments.find((p) => p.id === userId)?.paise ?? 0}
      owed={draft.shares.find((s) => s.id === userId)?.paise ?? 0}
    />
  );
  if (savedId)
    return (
      <FormScreen
        sensitive
        contentClassName="gap-space-lg"
        action={{ title: messages.view, onPress: viewSaved }}
      >
        <ScreenHeader back="/split" title={messages.expense + " "} accent={messages.saved} />
        <View className="items-center gap-space-md py-space-md">
          <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
            <Check color={colors.accent} size={34} />
          </View>
          <Text className="type-title-lg text-foreground">
            {messages.all}
            <AccentText>{messages.set}</AccentText>
          </Text>
          <Text className="type-body text-muted-foreground">{ledgerName}</Text>
        </View>
        {summary}
        <Button variant="link" title={messages.back} onPress={() => router.dismissTo("/split")} />
      </FormScreen>
    );
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: editing ? messages.saveChanges : saveLabel,
        onPress: onSave,
        loading: saving,
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader
        back="/split"
        title={messages.review}
        accent={editing ? messages.changes : subject}
      />
      {summary}
      <Text className="type-description text-muted-foreground">
        {ledgerName} · {messages.categories[draft.category]} ·{" "}
        {iou ? messages.iou : messages.labels[draft.method]}
        {draft.repeat ? " · " + RECURRING_MESSAGES.frequencies[draft.repeat] : null}
      </Text>
      {draft.note ? <Text className="type-body text-foreground">{draft.note}</Text> : null}
      <FieldLabel label={iou ? messages.lender : messages.payers} />
      <View className="rounded-xl border border-border bg-card px-card">
        {draft.payments.map((payment) => (
          <ExpenseRow
            key={payment.id}
            title={names.get(payment.id) ?? messages.stale}
            detail={formatMoney(payment.paise, draft.currency)}
          />
        ))}
      </View>
      <FieldLabel label={iou ? messages.borrower : messages.participants} />
      <View className="rounded-xl border border-border bg-card px-card">
        {draft.shares.map((share) => (
          <ExpenseRow
            key={share.id}
            title={names.get(share.id) ?? messages.stale}
            detail={formatMoney(share.paise, draft.currency)}
          />
        ))}
      </View>
      <Text className="type-description text-muted-foreground">{messages.disclosure}</Text>
      {!uncertain && (
        <Button variant="link" disabled={saving} title={messages.edit} onPress={onEdit} />
      )}
    </FormScreen>
  );
}
