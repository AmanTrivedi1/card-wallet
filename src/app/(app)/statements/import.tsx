import { Screen } from "@/components/ui/screen";
import { useLocalSearchParams } from "expo-router";
import { ScreenHeader } from "@/components/ui/screen-header";
import { StepTransition } from "@/components/ui/step-transition";
import { PdfExtractorHost } from "@/features/statements/pdf/pdf-extractor-host";
import { StatementReview } from "@/features/statements/components/statement-review";
import { formatStatementCoverage } from "@/features/statements/utils/statement-date";
import { useStatementImport } from "@/features/statements/hooks/use-statement-import";
import { StatementImportPanel } from "@/features/statements/components/statement-import-panel";
import { StatementPasswordSheet } from "@/features/statements/components/statement-password-sheet";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_PASSWORD_MESSAGES,
  STATEMENT_REVIEW_MESSAGES,
} from "@/features/statements/statements.messages";

export default function ImportStatementScreen() {
  const { cardId, emailId, sharedId } = useLocalSearchParams<{
    cardId?: string;
    emailId?: string;
    sharedId?: string;
  }>();
  const statementImport = useStatementImport(cardId ?? null, emailId ?? null, sharedId ?? null);
  const { state } = statementImport;
  const heading = state.step === "parsed" ? STATEMENT_REVIEW_MESSAGES : STATEMENT_IMPORT_MESSAGES;
  const passwordError =
    state.step === "locked" && state.passwordError
      ? state.passwordError === "savedWrong"
        ? STATEMENT_PASSWORD_MESSAGES.savedPasswordWrong
        : STATEMENT_PASSWORD_MESSAGES.wrongPassword
      : null;

  const header = (
    <ScreenHeader
      className="mb-space-md"
      back="/home"
      title={heading.titleStart}
      accent={heading.titleAccent}
      subtitle={state.step === "parsed" ? formatStatementCoverage(state.statement) : undefined}
    />
  );

  return (
    <StepTransition step={state.step === "parsed" ? 1 : 0}>
      {state.step === "parsed" ? (
        <StatementReview
          key={state.fingerprint}
          header={header}
          statement={state.statement}
          fingerprint={state.fingerprint}
          preferredCardId={cardId ?? null}
          emailId={state.file.emailId}
          takeRememberedPassword={statementImport.takeRememberedPassword}
          onChooseAnother={statementImport.chooseFile}
        />
      ) : (
        <Screen>
          {header}
          <StatementImportPanel statementImport={statementImport} />
          {state.step === "idle" ? null : (
            <StatementPasswordSheet
              key={state.file.uri}
              isOpen={state.step === "locked" && state.isSheetOpen}
              file={state.file}
              errorMessage={passwordError}
              onUnlock={statementImport.unlock}
              onCancel={statementImport.closePasswordSheet}
            />
          )}
          {statementImport.extractorHost ? (
            <PdfExtractorHost
              key={statementImport.extractorHost.key}
              {...statementImport.extractorHost.props}
            />
          ) : null}
        </Screen>
      )}
    </StepTransition>
  );
}
