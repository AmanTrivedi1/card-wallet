import { RefreshCw } from "lucide-react-native";
import type { ReactElement } from "react";
import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { useMerchantPreferences } from "@/features/statements/hooks/use-merchant-preferences";
import { useStatementReview } from "@/features/statements/hooks/use-statement-review";
import { REVIEW_PREVIEW_ROWS } from "@/features/statements/statements.constants";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_REVIEW_MESSAGES,
  STATEMENT_SAVE_ERROR_MESSAGES,
} from "@/features/statements/statements.messages";
import type { ParsedStatement } from "@/features/statements/statements.types";
import { resolveCategory } from "@/features/statements/utils/categories";
import { formatStatementCoverage } from "@/features/statements/utils/statement-date";
import { StatementCardPickerSheet } from "./statement-card-picker-sheet";
import { StatementCardRow } from "./statement-card-row";
import { StatementSaveResult } from "./statement-save-result";
import { StatementSpendCard } from "./statement-spend-card";
import { StatementTransactionList } from "./statement-transaction-list";
import { StatementWarnings } from "./statement-warnings";

export type StatementReviewProps = {
  header: ReactElement;
  statement: ParsedStatement;
  fingerprint: string;
  preferredCardId: string | null;
  takeRememberedPassword: () => string | null;
  onChooseAnother: () => void;
};

export function StatementReview({
  header,
  statement,
  fingerprint,
  preferredCardId,
  takeRememberedPassword,
  onChooseAnother,
}: StatementReviewProps) {
  const review = useStatementReview({
    statement,
    fingerprint,
    preferredCardId,
    takeRememberedPassword,
  });
  const { state } = review;
  const { preferences } = useMerchantPreferences();
  const isSaving = state.step === "saving";
  const period = formatStatementCoverage(statement);

  if (state.step === "saved") {
    return (
      <Screen contentClassName="pt-6">
        {header}
        <StatementSaveResult
          outcome={state.outcome}
          passwordStatus={review.passwordStatus}
          onRetryPassword={review.retryPassword}
        />
      </Screen>
    );
  }

  const summary = (
    <>
      {header}
      <StatementCardRow
        card={review.card}
        statementLastFour={statement.cardLastFour}
        disabled={isSaving}
        onPress={review.canChooseCard ? review.openPicker : undefined}
      />
      <StatementWarnings className="mt-4" warnings={review.warnings} />
      <StatementSpendCard className="mt-4" spend={review.spend} />
    </>
  );

  const actions = (
    <>
      {state.step === "failed" ? (
        <Notice className="mt-6" message={STATEMENT_SAVE_ERROR_MESSAGES[state.error]} />
      ) : null}

      <ScreenActions className="gap-3">
        {state.step === "failed" && state.error === "network" ? (
          <Button
            icon={RefreshCw}
            title={STATEMENT_REVIEW_MESSAGES.tryAgain}
            onPress={review.save}
          />
        ) : (
          <Button
            title={
              review.card
                ? STATEMENT_REVIEW_MESSAGES.importTransactions(statement.transactions.length)
                : STATEMENT_REVIEW_MESSAGES.chooseCard
            }
            loading={isSaving}
            onPress={review.card ? review.save : review.openPicker}
          />
        )}
        <Button
          variant="link"
          title={STATEMENT_IMPORT_MESSAGES.chooseAnother}
          disabled={isSaving}
          onPress={onChooseAnother}
        />
      </ScreenActions>
    </>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top", "bottom"]}>
      <StatementTransactionList
        transactions={statement.transactions}
        header={summary}
        footer={actions}
        previewCount={REVIEW_PREVIEW_ROWS}
        categoryOf={(transaction) => resolveCategory(transaction, preferences)}
      />
      <StatementCardPickerSheet
        isOpen={review.isPickerOpen}
        candidates={review.candidates}
        selectedCardId={review.card?.id ?? null}
        statementLastFour={statement.cardLastFour}
        onSelect={review.selectCard}
        onClose={review.closePicker}
      />
      <ConfirmSheet
        isOpen={state.step === "confirmReplace"}
        onClose={review.cancelReplacement}
        onConfirm={review.confirmReplacement}
        icon={RefreshCw}
        title={
          <>
            {STATEMENT_REVIEW_MESSAGES.replaceTitleStart}
            <Text className="font-display-italic text-accent">
              {STATEMENT_REVIEW_MESSAGES.replaceTitleAccent}
            </Text>
            {STATEMENT_REVIEW_MESSAGES.replaceTitleEnd}
          </>
        }
        message={STATEMENT_REVIEW_MESSAGES.replaceBody(period)}
        confirmLabel={STATEMENT_REVIEW_MESSAGES.replaceConfirm}
        cancelLabel={STATEMENT_REVIEW_MESSAGES.replaceCancel}
      />
    </SafeAreaView>
  );
}
