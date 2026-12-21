import { Split, UsersRound, Wallet } from "lucide-react-native";
import { Text, View } from "react-native";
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
import { TripDateField } from "@/features/split/groups/components/trip-date-field";
import { CategoryPicker } from "./category-picker";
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
  const { members, userId, ledgerName } = props;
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
        title: messages.reviewAction,
        onPress: () => void draft.submit(),
        loading: isSubmitting,
      }}
      actionHint={draft.error ? <Notice message={draft.error} /> : null}
    >
      <ExpenseHeading title={messages.new} accent={messages.expense} />
      {props.direct && (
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
    </FormScreen>
  );
}
