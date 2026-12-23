import { useTheme } from "@/theme/use-theme";
import { Notice } from "@/components/ui/notice";
import { ActivityIndicator, Text, View } from "react-native";
import type { StatementImportState } from "@/features/statements/hooks/use-statement-import";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_IMPORT_ERROR_MESSAGES,
} from "@/features/statements/statements.messages";

export type StatementImportStatusProps = {
  state: Exclude<StatementImportState, { step: "idle" | "parsed" }>;
};

export function StatementImportStatus({ state }: StatementImportStatusProps) {
  const { colors } = useTheme();

  switch (state.step) {
    case "reading":
      return (
        <View accessibilityLiveRegion="polite" className="flex-row items-center gap-space-sm">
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
    case "failed":
      return <Notice message={STATEMENT_IMPORT_ERROR_MESSAGES[state.error]} />;
  }
}
