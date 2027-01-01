import { router } from "expo-router";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { AmountField } from "./amount-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { SelectField } from "@/components/ui/select-field";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Repeat, Split, UsersRound, Wallet } from "lucide-react-native";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { FREQUENCIES } from "@/features/split/recurring/recurring.constants";
import { TripDateField } from "@/features/split/groups/components/trip-date-field";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type {
  DraftOptions,
  ExpenseDraftState,
} from "@/features/split/expenses/hooks/use-expense-draft";

const entryTypes = [
  { value: "purchase", label: messages.purchase },
  { value: "iou", label: messages.iou },
] as const;
const REPEAT_OPTIONS = FREQUENCIES.map((id) => ({
  id,
  label: RECURRING_MESSAGES.frequencies[id],
}));

export type ExpenseFormProps = Pick<
  DraftOptions,
  "members" | "original" | "purchase" | "direct"
> & {
  draft: ExpenseDraftState;
  ledgerName: string;
  hasRefunds: boolean;
};

export function ExpenseForm({
  draft,
  members,
  original,
  purchase,
  direct,
  ledgerName,
  hasRefunds,
}: ExpenseFormProps) {
  const { control, currency, participantIds, payers, category, isLocked } = draft;
  const error = draft.error || draft.saveError;
  const participants = members.filter((member) => participantIds.includes(member.id));
  const payerLabel =
    payers.mode === "multiple"
      ? messages.multiple
      : members.find((member) => member.id === payers.id)?.name;
  const categoryIcon = CATEGORIES.find((item) => item.key === category)?.icon;
  function submitTitle() {
    if (draft.uncertain) return messages.retry;
    if (draft.needsReview) return messages.reviewAction;
    if (original) return messages.saveChanges;
    return draft.type === "iou" ? messages.saveIou : messages.save;
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{
        title: submitTitle(),
        onPress: draft.submit,
        loading: draft.saving,
      }}
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader
        back="/split"
        title={original ? messages.editTitle : messages.new}
        accent={messages.expense}
      />
      {hasRefunds && <Notice message={messages.refundedNote} />}
      {direct && !original && (
        <SegmentedControl
          segments={entryTypes}
          value={draft.type}
          onChange={(value) => {
            if (!isLocked) draft.changeType(value);
          }}
        />
      )}
      <AmountField
        control={control}
        currency={currency}
        disabled={isLocked}
        onChooseCurrency={() => draft.open("currency")}
      />
      <FormField control={control} name="title" label={messages.description}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.description}
            editable={!isLocked}
            placeholder={messages.descriptionHint}
            maxLength={120}
          />
        )}
      </FormField>
      <FieldLabel label={draft.type === "iou" ? messages.lender : messages.participants} />
      {draft.type === "purchase" && draft.requiresReview && <Notice message={messages.staleRule} />}
      <Card variant="list">
        {draft.type === "iou" ? (
          members.map((member) => (
            <ExpenseRow
              key={member.id}
              title={member.name}
              detail={member.id === draft.lender ? messages.lender : messages.borrower}
              selected={member.id === draft.lender}
              onPress={() => {
                if (!isLocked) draft.chooseLender(member.id);
              }}
            />
          ))
        ) : (
          <>
            <ExpenseRow
              title={ledgerName}
              detail={
                participants.length === participantIds.length
                  ? participants.map((member) => member.name).join(", ")
                  : messages.stale
              }
              icon={UsersRound}
              onPress={() => draft.open("participants")}
            />
            <ExpenseRow
              title={messages.payers}
              detail={payerLabel ?? messages.stale}
              icon={Wallet}
              onPress={() => draft.open("payers")}
            />
            <ExpenseRow
              title={messages.labels[draft.rule.method]}
              icon={Split}
              onPress={() => draft.open("split")}
            />
          </>
        )}
        <ExpenseRow
          title={messages.categories[category]}
          icon={categoryIcon}
          onPress={() => draft.open("category")}
        />
      </Card>
      <FormField control={control} name="date" label={messages.date}>
        {(input) => <TripDateField input={input} label={messages.date} disabled={isLocked} />}
      </FormField>
      {!purchase && (
        <View className="gap-space-xs">
          <SelectField
            icon={Repeat}
            label={RECURRING_MESSAGES.repeat}
            anyLabel={RECURRING_MESSAGES.never}
            options={REPEAT_OPTIONS}
            value={draft.repeat}
            disabled={isLocked}
            onChange={draft.chooseRepeat}
          />
          {original?.split_recurring && (
            <Text className="type-description text-muted-foreground">
              {RECURRING_MESSAGES.futureOnly}
            </Text>
          )}
        </View>
      )}
      <FormField control={control} name="note" label={messages.note}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.note}
            editable={!isLocked}
            multiline
            maxLength={500}
            placeholder={messages.noteHint}
            className="h-20 py-space-sm"
            textAlignVertical="top"
          />
        )}
      </FormField>
      {original && (
        <>
          <Text className="rounded-lg bg-accent/10 p-space-md type-description text-foreground">
            {messages.editNote}
          </Text>
          <Button
            variant="link"
            title={messages.deleteAction}
            disabled={isLocked}
            onPress={() =>
              router.replace({
                pathname: "/split/expenses/delete/[expenseId]",
                params: { expenseId: original.id },
              })
            }
          />
        </>
      )}
    </FormScreen>
  );
}
