import { useState } from "react";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { SelectField } from "@/components/ui/select-field";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { APP_CATEGORIES } from "@/features/statements/statements.constants";
import { APP_CATEGORY_LABELS } from "@/features/statements/statements.messages";
import type { AnalyticsTransactionsState } from "@/features/analytics/hooks/use-analytics-transactions";
import {
  ANALYTICS_MESSAGES,
  ANALYTICS_TRANSACTIONS_MESSAGES as messages,
} from "@/features/analytics/analytics.messages";

const CATEGORY_OPTIONS = APP_CATEGORIES.map((id) => ({ id, label: APP_CATEGORY_LABELS[id] }));

export type TransactionsFilterSheetProps = { history: AnalyticsTransactionsState };

export function TransactionsFilterSheet({ history }: TransactionsFilterSheetProps) {
  const [draft, setDraft] = useState(history.filters);
  return (
    <FilterSheet
      title={messages.filterTitle}
      accent={messages.titleAccent}
      onClose={history.closeFilters}
      action={{ title: messages.show, onPress: () => history.applyFilters(draft) }}
    >
      <SelectField
        label={messages.month}
        options={history.periodOptions}
        value={draft.periodId}
        onChange={(periodId) => setDraft({ ...draft, periodId })}
      />
      <SelectField
        label={messages.card}
        anyLabel={ANALYTICS_MESSAGES.allCards}
        options={history.cards.map((card) => ({ id: card.id, label: getCardLabel(card) }))}
        value={draft.cardId}
        onChange={(cardId) => setDraft({ ...draft, cardId })}
      />
      <SelectField
        label={messages.category}
        anyLabel={messages.allCategories}
        options={CATEGORY_OPTIONS}
        value={draft.category}
        onChange={(category) => setDraft({ ...draft, category })}
      />
    </FilterSheet>
  );
}
