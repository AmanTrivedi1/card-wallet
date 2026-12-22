import { router } from "expo-router";
import { Split, UsersRound, Wallet } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  useExpenseDraft,
  type DraftOptions,
} from "@/features/split/expenses/hooks/use-expense-draft";
import { useRefunds } from "@/features/split/expenses/hooks/use-expenses";
import { TripDateField } from "@/features/split/groups/components/trip-date-field";
import { RepeatField } from "@/features/split/recurring/components/repeat-field";
import { RECURRING_MESSAGES } from "@/features/split/recurring/recurring.messages";
import { CategoryPicker } from "./category-picker";
import { ExpenseConflict } from "./expense-conflict";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseReview } from "./expense-review";
import { ExpenseRow } from "./expense-row";
import { ParticipantPicker } from "./participant-picker";
import { PayerPicker } from "./payer-picker";
import { SplitPicker } from "./split-picker";

const entryTypes = [
  { value: "purchase", label: messages.purchase },
  { value: "iou", label: messages.iou },
] as const;

export type ExpenseFormProps = DraftOptions & { ledgerName: string };

export function ExpenseForm(props: ExpenseFormProps) {
  const { members, userId, ledgerName, original } = props;
  const refunds = useRefunds(original?.id);
  const draft = useExpenseDraft(props);
  const { control, picker, participantIds, payers, category, isSubmitting } = draft;
  const participants = members.filter((member) => participantIds.includes(member.id));
  if (picker === "split")
    return (
      <SplitPicker
        members={participants}
        total={draft.total}
        rule={draft.rule}
        stale={draft.requiresReview}
        onApply={draft.chooseRule}
      />
    );
  if (picker === "category")
    return <CategoryPicker category={category} onApply={draft.chooseCategory} />;
  if (picker === "participants")
    return (
      <ParticipantPicker
        members={members}
        selected={participantIds}
        onApply={draft.chooseParticipants}
      />
    );
  if (picker === "payers")
    return (
      <PayerPicker
        members={members}
        userId={userId}
        payers={payers}
        total={draft.total}
        onApply={draft.choosePayers}
      />
    );
  if (draft.review && draft.hasConflict && original)
    return (
      <ExpenseConflict
        draft={draft.review}
        expenseId={original.id}
        userId={userId}
        onContinue={draft.continueFrom}
        onDiscard={draft.discard}
      />
    );
  if (draft.review)
    return (
      <ExpenseReview
        userId={userId}
        saving={draft.saving}
        savedId={draft.savedId}
        error={draft.saveError}
        uncertain={draft.uncertain}
        onSave={draft.save}
        draft={draft.review}
        members={members}
        ledgerName={ledgerName}
        onEdit={draft.edit}
      />
    );
  const payerLabel =
    payers.mode === "multiple"
      ? messages.multiple
      : members.find((member) => member.id === payers.id)?.name;
  const categoryIcon = CATEGORIES.find((item) => item.key === category)?.icon;
  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
      action={{
        title: original ? messages.reviewChanges : messages.reviewAction,
        onPress: () => void draft.submit(),
        loading: isSubmitting,
      }}
      actionHint={draft.error ? <Notice message={draft.error} /> : null}
    >
      <ExpenseHeading
        title={original ? messages.editTitle : messages.new}
        accent={messages.expense}
      />
      {!!refunds.data?.length && <Notice message={messages.refundedNote} />}
      {props.direct && !original && (
        <SegmentedControl
          segments={entryTypes}
          value={draft.type}
          onChange={(value) => {
            if (!isSubmitting) draft.changeType(value);
          }}
        />
      )}
      <FormField control={control} name="amount" label={messages.amount}>
        {(input) => (
          <View className="flex-row items-center justify-center">
            <Text className="font-display text-display-md text-foreground">₹</Text>
            <Input
              {...input}
              accessibilityLabel={messages.amount}
              editable={!isSubmitting}
              keyboardType="decimal-pad"
              placeholder="0"
              className="h-16 max-w-[85%] min-w-16 border-0 bg-background px-1 text-center font-display text-display-md"
            />
          </View>
        )}
      </FormField>
      <FormField control={control} name="title" label={messages.description}>
        {(input) => (
          <Input
            {...input}
            accessibilityLabel={messages.description}
            editable={!isSubmitting}
            placeholder={messages.descriptionHint}
            maxLength={120}
          />
        )}
      </FormField>
      <FieldLabel label={draft.type === "iou" ? messages.lender : messages.participants} />
      {draft.type === "purchase" && draft.requiresReview && <Notice message={messages.staleRule} />}
      <View className="rounded-xl border border-border bg-card px-4">
        {draft.type === "iou" ? (
          members.map((member) => (
            <ExpenseRow
              key={member.id}
              title={member.name}
              detail={member.id === draft.lender ? messages.lender : messages.borrower}
              selected={member.id === draft.lender}
              onPress={() => {
                if (!isSubmitting) draft.chooseLender(member.id);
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
      </View>
      <FormField control={control} name="date" label={messages.date}>
        {(input) => <TripDateField input={input} label={messages.date} disabled={isSubmitting} />}
      </FormField>
      {!props.purchase && (
        <View className="gap-2">
          <FieldLabel label={RECURRING_MESSAGES.repeat} />
          <RepeatField value={draft.repeat} disabled={isSubmitting} onChange={draft.chooseRepeat} />
          {original?.split_recurring && (
            <Text className="font-body text-sm text-muted-foreground">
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
            editable={!isSubmitting}
            multiline
            maxLength={500}
            placeholder={messages.noteHint}
            className="h-20 py-3"
            textAlignVertical="top"
          />
        )}
      </FormField>
      {original && (
        <>
          <Text className="rounded-lg bg-accent/10 p-4 font-body text-sm text-foreground">
            {messages.editNote}
          </Text>
          <Button
            variant="link"
            title={messages.deleteAction}
            disabled={isSubmitting}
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
