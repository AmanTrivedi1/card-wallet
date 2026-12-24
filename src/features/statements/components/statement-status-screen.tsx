import { StatusScreen } from "@/components/ui/status-screen";
import { StatementDetailsSkeleton } from "./statement-details-skeleton";
import { STATEMENT_DETAILS_MESSAGES } from "@/features/statements/statements.messages";
import type { StatementDetailsStatus } from "@/features/statements/hooks/use-statement-details";

const BACK_TO_CARDS = { label: STATEMENT_DETAILS_MESSAGES.back, href: "/home" } as const;

export type StatementStatusScreenProps = {
  status: StatementDetailsStatus;
  onRetry: () => void;
};

export function StatementStatusScreen({ status, onRetry }: StatementStatusScreenProps) {
  switch (status) {
    case "loading":
      return <StatementDetailsSkeleton />;
    case "error":
      return (
        <StatusScreen
          title={STATEMENT_DETAILS_MESSAGES.unavailableTitle}
          message={STATEMENT_DETAILS_MESSAGES.loadFailed}
          onRetry={onRetry}
          action={BACK_TO_CARDS}
        />
      );
    case "missing":
      return (
        <StatusScreen
          title={STATEMENT_DETAILS_MESSAGES.notFoundTitle}
          message={STATEMENT_DETAILS_MESSAGES.notFound}
          action={BACK_TO_CARDS}
        />
      );
    case "unreadable":
      return (
        <StatusScreen
          title={STATEMENT_DETAILS_MESSAGES.unavailableTitle}
          message={STATEMENT_DETAILS_MESSAGES.unreadable}
          action={BACK_TO_CARDS}
        />
      );
  }
}
