import { LockKeyhole, RotateCw, Upload } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { StatementFileRow } from "@/features/statements/components/statement-file-row";
import { StatementImportIntro } from "@/features/statements/components/statement-import-intro";
import { StatementImportStatus } from "@/features/statements/components/statement-import-status";
import { StatementPasswordSheet } from "@/features/statements/components/statement-password-sheet";
import { StatementPrivacyNote } from "@/features/statements/components/statement-privacy-note";
import { useStatementImport } from "@/features/statements/hooks/use-statement-import";
import { PdfExtractorHost } from "@/features/statements/pdf/pdf-extractor-host";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";

export default function ImportStatementScreen() {
  const statementImport = useStatementImport();
  const { state } = statementImport;

  return (
    <Screen contentClassName="pt-6">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {STATEMENT_IMPORT_MESSAGES.titleStart}
          <Text className="font-display-italic text-accent">
            {STATEMENT_IMPORT_MESSAGES.titleAccent}
          </Text>
        </Text>
      </View>
      <Text className="mt-1.5 font-body text-sm text-muted-foreground">
        {STATEMENT_IMPORT_MESSAGES.subtitle}
      </Text>

      {state.step === "idle" ? (
        <StatementImportIntro className="mt-10" />
      ) : (
        <View className="mt-8 gap-3">
          <StatementFileRow file={state.file} />
          <StatementImportStatus state={state} />
        </View>
      )}

      {statementImport.fileError ? (
        <Notice className="mt-6" message={statementImport.fileError} />
      ) : null}

      <ScreenActions className="gap-3">
        {state.step === "locked" ? (
          <Button
            icon={LockKeyhole}
            title={STATEMENT_IMPORT_MESSAGES.enterPassword}
            onPress={statementImport.openPasswordSheet}
          />
        ) : null}
        {statementImport.canRetry ? (
          <Button
            icon={RotateCw}
            title={STATEMENT_IMPORT_MESSAGES.tryAgain}
            onPress={statementImport.retry}
          />
        ) : null}
        <Button
          variant={state.step === "idle" ? "primary" : "secondary"}
          icon={Upload}
          title={
            state.step === "idle"
              ? STATEMENT_IMPORT_MESSAGES.choosePdf
              : STATEMENT_IMPORT_MESSAGES.chooseAnother
          }
          loading={statementImport.isChoosingFile}
          disabled={state.step === "reading"}
          onPress={statementImport.chooseFile}
        />
        <StatementPrivacyNote className="mt-2" />
      </ScreenActions>

      {state.step === "idle" ? null : (
        <StatementPasswordSheet
          key={state.file.uri}
          isOpen={state.step === "locked" && state.isSheetOpen}
          file={state.file}
          isWrongPassword={state.step === "locked" && state.isWrongPassword}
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
