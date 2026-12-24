import { useState } from "react";
import { FormScreen } from "@/components/ui/form-screen";
import { SelectField } from "@/components/ui/select-field";
import { ScreenHeader } from "@/components/ui/screen-header";
import { formatMonth } from "@/features/analytics/utils/months";
import type { SplitSpendingState } from "@/features/analytics/hooks/use-split-spending";
import { SPLIT_SPENDING_MESSAGES as messages } from "@/features/analytics/analytics.messages";

export type SplitSpendingFilterFormProps = { spending: SplitSpendingState };

export function SplitSpendingFilterForm({ spending }: SplitSpendingFilterFormProps) {
  const [draft, setDraft] = useState(spending.filters);
  const { months, currencies } = spending.optionsFor(draft.groupId);
  const chooseGroup = (groupId: string | null) => {
    const hasMonth = spending.optionsFor(groupId).months.some((month) => month === draft.month);
    setDraft({ ...draft, groupId, month: hasMonth ? draft.month : null });
  };
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-lg"
      action={{ title: messages.show, onPress: () => spending.applyFilters(draft) }}
    >
      <ScreenHeader back="/analytics" title={messages.filterTitle} accent={messages.titleAccent} />
      <SelectField
        label={messages.group}
        anyLabel={messages.allGroups}
        options={spending.groups}
        value={draft.groupId}
        onChange={chooseGroup}
      />
      <SelectField
        label={messages.month}
        anyLabel={messages.allTime}
        options={months.map((month) => ({ id: month, label: formatMonth(month) }))}
        value={draft.month}
        onChange={(month) => setDraft({ ...draft, month })}
      />
      {currencies.length > 1 && (
        <SelectField
          label={messages.currency}
          options={currencies.map((code) => ({ id: code, label: code }))}
          value={currencies.find((code) => code === draft.currency) ?? currencies[0] ?? null}
          onChange={(currency) => currency && setDraft({ ...draft, currency })}
        />
      )}
    </FormScreen>
  );
}
