import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field-label";
import { RetryNotice } from "@/components/ui/retry-notice";
import { LoadingState } from "@/components/ui/loading-state";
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
  const history = useStatementHistory(cardId);

  const renderBody = () => {
    if (history.isLoading) {
      return (
        <LoadingState
          className="px-space-lg py-space-md"
          message={STATEMENT_HISTORY_MESSAGES.loading}
        />
      );
    }
    if (history.hasFailed) {
      return (
        <RetryNotice
          className="px-space-lg py-space-md"
          message={STATEMENT_HISTORY_MESSAGES.loadFailed}
          onRetry={history.retry}
        />
      );
    }
    if (history.items.length === 0) {
      return (
        <Text className="px-space-lg py-space-md type-caption text-muted-foreground">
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
            "px-space-lg py-space-md type-caption text-muted-foreground",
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
      {history.isRefetchError ? (
        <CardRefreshNotice isRetrying={history.isRetrying} onRetry={history.retry} />
      ) : null}
      <Card variant="flush">{renderBody()}</Card>
      <StatementPasswordSetting cardId={cardId} />
    </View>
  );
}
