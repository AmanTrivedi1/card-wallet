import { LockKeyhole, RotateCw, Upload } from "lucide-react-native";
import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import type { StatementImportController } from "@/features/statements/hooks/use-statement-import";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";
import { StatementFileRow } from "./statement-file-row";
import { StatementImportIntro } from "./statement-import-intro";
import { StatementImportStatus } from "./statement-import-status";
import { StatementPrivacyNote } from "./statement-privacy-note";

export type StatementImportPanelProps = {
  statementImport: StatementImportController;
};

export function StatementImportPanel({ statementImport }: StatementImportPanelProps) {
  const { state } = statementImport;

  return (
    <>
      {state.step === "idle" || state.step === "parsed" ? (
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
    </>
  );
}
