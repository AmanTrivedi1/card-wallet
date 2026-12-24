import { formatMonth } from "./months";
import { periodLabel } from "./periods";
import type { PaymentCard } from "@/features/cards/cards.types";
import { getCardLabel } from "@/features/cards/utils/card-format";
import type { AppCategory } from "@/features/statements/statements.types";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import type { AnalyticsPeriod, MonthKey } from "@/features/analytics/analytics.types";
import {
  ANALYTICS_MESSAGES,
  SPLIT_SPENDING_MESSAGES,
} from "@/features/analytics/analytics.messages";

const join = (parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ");

type CardName = Pick<PaymentCard, "issuerName" | "cardName" | "lastFour">;

export function describeCardFilters({
  period,
  card,
  category,
}: {
  period: AnalyticsPeriod;
  card?: CardName;
  category?: AppCategory | null;
}) {
  return join([
    periodLabel(period),
    card ? getCardLabel(card) : ANALYTICS_MESSAGES.allCards,
    category && APP_CATEGORY_LABELS[category],
  ]);
}

export function describeSpendingFilters({
  groupName,
  month,
  currency,
}: {
  groupName?: string;
  month: MonthKey | null;
  currency: string | null;
}) {
  return join([
    groupName ?? SPLIT_SPENDING_MESSAGES.allGroups,
    month ? formatMonth(month) : SPLIT_SPENDING_MESSAGES.allTime,
    currency,
  ]);
}
