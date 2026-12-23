import { useLocalSearchParams } from "expo-router";
import { useStatementDetails } from "@/features/statements/hooks/use-statement-details";
import { StatementDetailsView } from "@/features/statements/components/statement-details-view";
import { StatementStatusScreen } from "@/features/statements/components/statement-status-screen";

export default function StatementDetailsScreen() {
  const { statementId } = useLocalSearchParams<{ statementId: string }>();
  const details = useStatementDetails(statementId);

  if (details.content.status !== "ready") {
    return <StatementStatusScreen status={details.content.status} onRetry={details.retry} />;
  }

  return <StatementDetailsView content={details.content} details={details} />;
}
