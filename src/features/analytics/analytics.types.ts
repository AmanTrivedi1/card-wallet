import type { AppCategory, StatementTransaction } from "@/features/statements/statements.types";

export type MonthKey = string;

export type AnalyticsTransaction = StatementTransaction & {
  key: string;
  statementId: string;
  cardId: string;
  merchant: string;
  appCategory: AppCategory | null;
};

export type StatementSpan = {
  statementId: string;
  cardId: string;
  start: string;
  end: string;
};

export type MonthCoverage = "missing" | "partial" | "complete";

export type AnalyticsPeriod =
  | { kind: "month"; month: MonthKey }
  | { kind: "statement"; statementId: string; start: string; end: string };

export type CategorySpend = { category: AppCategory; paise: number };

export type CardSpend = { cardId: string; paise: number; count: number };

export type MerchantSpend = { merchant: string; name: string; paise: number; count: number };
