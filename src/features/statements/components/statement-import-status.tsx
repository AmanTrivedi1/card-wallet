import { ActivityIndicator, Text, View } from "react-native";
import { Notice } from "@/components/ui/notice";
import type { StatementImportState } from "@/features/statements/hooks/use-statement-import";
import {
  STATEMENT_IMPORT_MESSAGES,
  STATEMENT_READ_ERROR_MESSAGES,
} from "@/features/statements/statements.messages";
import { useTheme } from "@/theme/use-theme";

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
    case "extracted":
      return (
        <View className="gap-2">
          <Notice
            variant="success"
            message={STATEMENT_IMPORT_MESSAGES.extracted(state.pages.length)}
          />
          <Text className="font-body text-caption text-muted-foreground">
            {STATEMENT_IMPORT_MESSAGES.nextHint}
          </Text>
        </View>
      );
    case "failed":
      return <Notice message={STATEMENT_READ_ERROR_MESSAGES[state.error]} />;
  }
}
