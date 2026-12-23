import { Text } from "react-native";
import { Notice } from "@/components/ui/notice";
import { LoadingState } from "@/components/ui/loading-state";
import type { StatementImportState } from "@/features/statements/hooks/use-statement-import";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_IMPORT_ERROR_MESSAGES,
} from "@/features/statements/statements.messages";

export type StatementImportStatusProps = {
  state: Exclude<StatementImportState, { step: "idle" | "parsed" }>;
};

export function StatementImportStatus({ state }: StatementImportStatusProps) {
  switch (state.step) {
    case "reading":
      return (
        <LoadingState
          message={
            state.pageCount
              ? STATEMENT_IMPORT_MESSAGES.readingPage(state.page, state.pageCount)
              : STATEMENT_IMPORT_MESSAGES.opening
          }
        />
      );
    case "locked":
      return (
        <Text className="type-caption text-muted-foreground">
          {STATEMENT_IMPORT_MESSAGES.locked}
        </Text>
      );
    case "failed":
      return <Notice message={STATEMENT_IMPORT_ERROR_MESSAGES[state.error]} />;
  }
}
