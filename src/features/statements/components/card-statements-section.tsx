import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { ActivityIndicator, Text, View } from "react-native";
import { StatementHistoryRow } from "./statement-history-row";
import { StatementPasswordSetting } from "./statement-password-setting";
import { CardRefreshNotice } from "@/features/cards/components/card-refresh-notice";
import { STATEMENT_HISTORY_MESSAGES } from "@/features/statements/statements.messages";
import { useStatementHistory } from "@/features/statements/hooks/use-statement-history";

export type CardStatementsSectionProps = {
  cardId: string;
  className?: string;
};

export function CardStatementsSection({ cardId, className }: CardStatementsSectionProps) {
  const { colors } = useTheme();
  const history = useStatementHistory(cardId);

  const renderBody = () => {
    if (history.isLoading) {
      return (
        <View
          accessibilityLiveRegion="polite"
          className="flex-row items-center gap-space-sm px-space-lg py-space-md"
        >
          <ActivityIndicator color={colors.accent} />
          <Text className="font-body text-caption text-muted-foreground">
            {STATEMENT_HISTORY_MESSAGES.loading}
          </Text>
        </View>
      );
    }
    if (history.hasFailed) {
      return (
        <View className="gap-space-sm px-space-lg py-space-md">
          <Text className="font-body text-caption text-muted-foreground">
            {STATEMENT_HISTORY_MESSAGES.loadFailed}
          </Text>
          <Button variant="link" title={STATEMENT_HISTORY_MESSAGES.retry} onPress={history.retry} />
        </View>
      );
    }
    if (history.items.length === 0) {
      return (
        <Text className="px-space-lg py-space-md font-body text-caption text-muted-foreground">
          {STATEMENT_HISTORY_MESSAGES.empty}
        </Text>
      );
    }
    return history.items.map((item, index) =>
      item.isReadable ? (
        <StatementHistoryRow
          key={item.id}
          item={item}
          hasDivider={index > 0}
          onPress={() => history.openStatement(item.id)}
        />
      ) : (
        <Text
          key={item.id}
          className={cn(
            "px-space-lg py-space-md font-body text-caption text-muted-foreground",
            index > 0 && "border-t border-border",
          )}
        >
          {STATEMENT_HISTORY_MESSAGES.unreadable}
        </Text>
      ),
    );
  };

  return (
    <View className={cn("gap-space-sm", className)}>
      <FieldLabel label={STATEMENT_HISTORY_MESSAGES.title} />
      {history.isRefetchError ? <CardRefreshNotice onRetry={history.retry} /> : null}
      <View className="rounded-xl border border-border bg-card">{renderBody()}</View>
      <StatementPasswordSetting cardId={cardId} />
    </View>
  );
}
