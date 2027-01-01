import { View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { StatementFileRow } from "./statement-file-row";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { ScreenActions } from "@/components/ui/screen-actions";
import { StatementPrivacyNote } from "./statement-privacy-note";
import { StatementImportStatus } from "./statement-import-status";
import { LockKeyhole, RotateCw, Upload } from "lucide-react-native";
import { statementIllustration } from "@/components/ui/illustrations";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementImportController } from "@/features/statements/hooks/use-statement-import";

export type StatementImportPanelProps = {
  statementImport: StatementImportController;
};

export function StatementImportPanel({ statementImport }: StatementImportPanelProps) {
  const { state } = statementImport;

  return (
    <>
      {statementImport.isOpeningEmail ? (
        <LoadingState message={STATEMENT_IMPORT_MESSAGES.downloading} />
      ) : state.step === "idle" || state.step === "parsed" ? (
        <EmptyState
          className="mt-space-xl"
          illustration={statementIllustration}
          title={STATEMENT_IMPORT_MESSAGES.introTitle}
          accent={STATEMENT_IMPORT_MESSAGES.introAccent}
          description={STATEMENT_IMPORT_MESSAGES.introBody}
        />
      ) : (
        <View className="mt-space-3xl gap-space-sm">
          <StatementFileRow file={state.file} />
          <StatementImportStatus state={state} />
        </View>
      )}

      {statementImport.fileError ? (
        <Notice className="mt-space-xl" message={statementImport.fileError} />
      ) : null}

      <ScreenActions className="gap-space-sm">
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
          variant={state.step === "idle" && !statementImport.canRetry ? "primary" : "secondary"}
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
        <StatementPrivacyNote className="mt-space-xs" />
      </ScreenActions>
    </>
  );
}
