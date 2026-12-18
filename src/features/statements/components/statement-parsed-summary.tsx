import { Text, View } from "react-native";
import { Notice } from "@/components/ui/notice";
import { STATEMENT_IMPORT_MESSAGES } from "@/features/statements/statements.messages";
import type { ParsedStatement } from "@/features/statements/statements.types";
import { formatPaise } from "@/features/statements/utils/money";
import {
  formatStatementDate,
  formatStatementPeriod,
} from "@/features/statements/utils/statement-date";

export type StatementParsedSummaryProps = {
  statement: ParsedStatement;
};

export function StatementParsedSummary({ statement }: StatementParsedSummaryProps) {
  const { periodStart, periodEnd, statementDate, totalDuePaise } = statement;
  const period = periodStart
    ? formatStatementPeriod(periodStart, periodEnd)
    : STATEMENT_IMPORT_MESSAGES.statementDate(formatStatementDate(statementDate));
  const balance =
    totalDuePaise >= 0
      ? STATEMENT_IMPORT_MESSAGES.totalDue(formatPaise(totalDuePaise))
      : STATEMENT_IMPORT_MESSAGES.creditBalance(formatPaise(-totalDuePaise));

  return (
    <View className="gap-2">
      <Notice variant="success" message={STATEMENT_IMPORT_MESSAGES.parsed(statement.issuerName)} />
      <Text className="font-body text-sm text-foreground">
        {STATEMENT_IMPORT_MESSAGES.parsedDetails(
          period,
          statement.cardLastFour,
          statement.transactions.length,
        )}
      </Text>
      <Text className="font-body-semibold text-sm text-foreground">{balance}</Text>
      {statement.verification === "unverified" ? (
        <Text className="font-body text-caption text-accent">
          {STATEMENT_IMPORT_MESSAGES.unverified}
        </Text>
      ) : null}
      <Text className="font-body text-caption text-muted-foreground">
        {STATEMENT_IMPORT_MESSAGES.nextHint}
      </Text>
    </View>
  );
}
