import { ActivityIndicator, Text, View } from "react-native";
import { Notice } from "@/components/ui/notice";
import type { StatementImportState } from "@/features/statements/hooks/use-statement-import";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_IMPORT_ERROR_MESSAGES,
} from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";
import { StatementParsedSummary } from "./statement-parsed-summary";

export type StatementImportStatusProps = {
  state: Exclude<StatementImportState, { step: "idle" }>;
};

export function StatementImportStatus({ state }: StatementImportStatusProps) {
  const { colors } = useTheme();

  switch (state.step) {
    case "reading":
      return (
        <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2.5">
          <ActivityIndicator color={colors.accent} />
          <Text className="font-body text-caption text-muted-foreground">
            {state.pageCount
              ? STATEMENT_IMPORT_MESSAGES.readingPage(state.page, state.pageCount)
              : STATEMENT_IMPORT_MESSAGES.opening}
          </Text>
        </View>
      );
    case "locked":
      return (
        <Text className="font-body text-caption text-muted-foreground">
          {STATEMENT_IMPORT_MESSAGES.locked}
        </Text>
      );
    case "parsed":
      return <StatementParsedSummary statement={state.statement} />;
    case "failed":
      return <Notice message={STATEMENT_IMPORT_ERROR_MESSAGES[state.error]} />;
  }
}
