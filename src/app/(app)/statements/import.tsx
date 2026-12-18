import { Upload } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { StatementFileRow } from "@/features/statements/components/statement-file-row";
import { StatementImportIntro } from "@/features/statements/components/statement-import-intro";
import { StatementPrivacyNote } from "@/features/statements/components/statement-privacy-note";
import { useStatementFile } from "@/features/statements/hooks/use-statement-file";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";

export default function ImportStatementScreen() {
  const { file, error, isBusy, chooseFile } = useStatementFile();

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

      {file ? (
        <View className="mt-8 gap-2">
          <StatementFileRow file={file} />
          <Text className="font-body text-caption text-muted-foreground">
            {STATEMENT_IMPORT_MESSAGES.readyHint}
          </Text>
        </View>
      ) : (
        <StatementImportIntro className="mt-10" />
      )}

      {error ? <Notice className="mt-6" message={error} /> : null}

      <ScreenActions className="gap-5">
        <Button
          variant={file ? "secondary" : "primary"}
          icon={Upload}
          title={
            file ? STATEMENT_IMPORT_MESSAGES.chooseAnother : STATEMENT_IMPORT_MESSAGES.choosePdf
          }
          loading={isBusy}
          onPress={chooseFile}
        />
        <StatementPrivacyNote />
      </ScreenActions>
    </Screen>
  );
}
