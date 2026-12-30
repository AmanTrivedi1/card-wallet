import { ExpenseForm } from "./expense-form";
import { PayerPicker } from "./payer-picker";
import { SplitPicker } from "./split-picker";
import { Trash2 } from "lucide-react-native";
import { ExpenseReview } from "./expense-review";
import { CategoryPicker } from "./category-picker";
import { CurrencyPicker } from "./currency-picker";
import { ExpenseConflict } from "./expense-conflict";
import { ParticipantPicker } from "./participant-picker";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { StepTransition } from "@/components/ui/step-transition";
import { useRefunds } from "@/features/split/expenses/hooks/use-expenses";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  useExpenseDraft,
  type DraftOptions,
} from "@/features/split/expenses/hooks/use-expense-draft";

export type ExpenseStepsProps = DraftOptions & { ledgerName: string };

export function ExpenseSteps(props: ExpenseStepsProps) {
  const { members, userId, ledgerName, original, purchase, direct } = props;
  const refunds = useRefunds(original?.id);
  const draft = useExpenseDraft(props);
  const { currency, picker, participantIds, payers, category } = draft;

  const renderStep = () => {
    if (picker === "split")
      return (
        <SplitPicker
          members={members.filter((member) => participantIds.includes(member.id))}
          total={draft.total}
          currency={currency}
          rule={draft.rule}
          stale={draft.requiresReview}
          onApply={draft.chooseRule}
        />
      );
    if (picker === "currency")
      return <CurrencyPicker currency={currency} onApply={draft.chooseCurrency} />;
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
          currency={currency}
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

    return (
      <ExpenseForm
        draft={draft}
        members={members}
        original={original}
        purchase={purchase}
        direct={direct}
        ledgerName={ledgerName}
        hasRefunds={!!refunds.data?.length}
      />
    );
  };

  return (
    <>
      <StepTransition step={draft.step}>{renderStep()}</StepTransition>
      <ConfirmSheet
        {...draft.leaveSheet}
        icon={Trash2}
        title={original ? messages.discardChangesTitle : messages.discardTitle}
        accent={original ? messages.changes : messages.expenseAccent}
        message={draft.uncertain ? messages.saveError : messages.discardHint}
        confirmLabel={messages.discard}
        cancelLabel={messages.keep}
      />
    </>
  );
}
