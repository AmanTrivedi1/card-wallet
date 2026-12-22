import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { AccentText } from "@/components/ui/accent-text";
import { BackButton } from "@/components/ui/back-button";
import { Screen } from "@/components/ui/screen";
import { StatementImportPanel } from "@/features/statements/components/statement-import-panel";
import { StatementPasswordSheet } from "@/features/statements/components/statement-password-sheet";
import { StatementReview } from "@/features/statements/components/statement-review";
import { useStatementImport } from "@/features/statements/hooks/use-statement-import";
import { PdfExtractorHost } from "@/features/statements/pdf/pdf-extractor-host";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_PASSWORD_MESSAGES,
  STATEMENT_REVIEW_MESSAGES,
} from "@/features/statements/statements.messages";
import { formatStatementCoverage } from "@/features/statements/utils/statement-date";

export default function ImportStatementScreen() {
  const { cardId } = useLocalSearchParams<{ cardId?: string }>();
  const statementImport = useStatementImport(cardId ?? null);
  const { state } = statementImport;
  const heading = state.step === "parsed" ? STATEMENT_REVIEW_MESSAGES : STATEMENT_IMPORT_MESSAGES;
  const passwordError =
    state.step === "locked" && state.passwordError
      ? state.passwordError === "savedWrong"
        ? STATEMENT_PASSWORD_MESSAGES.savedPasswordWrong
        : STATEMENT_PASSWORD_MESSAGES.wrongPassword
      : null;

  const header = (
    <>
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {heading.titleStart}
          <AccentText>{heading.titleAccent}</AccentText>
        </Text>
      </View>
      <Text className="mt-1.5 mb-6 font-body text-sm text-muted-foreground">
        {state.step === "parsed"
          ? formatStatementCoverage(state.statement)
          : STATEMENT_IMPORT_MESSAGES.subtitle}
      </Text>
    </>
  );

  if (state.step === "parsed") {
    return (
      <StatementReview
        key={state.fingerprint}
        header={header}
        statement={state.statement}
        fingerprint={state.fingerprint}
        preferredCardId={cardId ?? null}
        takeRememberedPassword={statementImport.takeRememberedPassword}
        onChooseAnother={statementImport.chooseFile}
      />
    );
  }

  return (
    <Screen contentClassName="pt-6">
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
  );
}
