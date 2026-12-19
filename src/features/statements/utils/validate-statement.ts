import type { PaymentCard } from "@/features/cards/cards.types";
import type { ParsedStatement } from "@/features/statements/statements.types";
import { toLocalDate } from "./statement-date";
import type { StatementSpend } from "./statement-spend";

export type StatementWarning =
  "cardMismatch" | "issuerMismatch" | "dueDayChanged" | "unverified" | "unclassified";

type MatchInput = {
  statement: ParsedStatement;
  cards: PaymentCard[];
  preferredCardId: string | null;
};

/**
 * Credit cards whose last four digits match the statement. The card the
 * import was opened from is pre-selected only when it is one of them, so a
 * statement is never linked by its last four digits alone.
 */
export function matchStatementCards({ statement, cards, preferredCardId }: MatchInput) {
  const candidates = cards.filter(
    (card) => card.cardType === "credit" && card.lastFour === statement.cardLastFour,
  );
  const preferred = candidates.find((card) => card.id === preferredCardId);
  return { candidates, selectedCardId: preferred?.id ?? null };
}

/** False when the only matching card is already selected, so there is nothing to choose. */
export function canChooseStatementCard(candidates: PaymentCard[], selected: PaymentCard | null) {
  return !(candidates.length === 1 && selected !== null);
}

const firstWord = (name: string) => name.trim().split(/\s+/)[0]?.toLowerCase() ?? "";

/** The card's due day as it falls in the statement's due month, e.g. 31 → 30 in November. */
function dueDayInMonth(dueDay: number, dueDate: Date) {
  const daysInMonth = new Date(dueDate.getFullYear(), dueDate.getMonth() + 1, 0).getDate();
  return Math.min(dueDay, daysInMonth);
}

type WarningInput = {
  statement: ParsedStatement;
  spend: StatementSpend;
  card: PaymentCard | null;
  preferredCard: PaymentCard | null;
};

/** Things the person should know before saving. None of them block the save. */
export function statementWarnings({
  statement,
  spend,
  card,
  preferredCard,
}: WarningInput): StatementWarning[] {
  const warnings: StatementWarning[] = [];
  const dueDate = toLocalDate(statement.dueDate);

  if (preferredCard && preferredCard.lastFour !== statement.cardLastFour) {
    warnings.push("cardMismatch");
  }
  if (
    card &&
    statement.issuerName &&
    firstWord(card.issuerName) !== firstWord(statement.issuerName)
  ) {
    warnings.push("issuerMismatch");
  }
  if (card?.dueDay && dueDayInMonth(card.dueDay, dueDate) !== dueDate.getDate()) {
    warnings.push("dueDayChanged");
  }
  if (statement.verification === "unverified") {
    warnings.push("unverified");
  }
  if (spend.unclassifiedCount > 0) {
    warnings.push("unclassified");
  }
  return warnings;
}
