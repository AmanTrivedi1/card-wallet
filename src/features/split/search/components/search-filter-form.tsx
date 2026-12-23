import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { SelectField } from "@/components/ui/select-field";
import { parseDecimal } from "@/features/split/shared/money";
import { CURRENCIES } from "@/features/split/shared/currencies";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES } from "@/features/split/expenses/expenses.messages";
import { DIRECT, type SearchFilters } from "@/features/split/search/search.schemas";
import { ExpenseHeading } from "@/features/split/expenses/components/expense-heading";
import type { SearchOptions } from "@/features/split/search/hooks/use-search-options";
import { SEARCH_MESSAGES as messages } from "@/features/split/search/search.messages";
import { monthLabel, NO_FILTERS, toOptions } from "@/features/split/search/utils/search-options";

const CATEGORY_OPTIONS = CATEGORIES.map(({ key }) => ({
  id: key,
  label: EXPENSE_MESSAGES.categories[key],
}));

export type SearchFilterFormProps = {
  filters: SearchFilters;
  options: SearchOptions;
  onApply: (filters: SearchFilters) => void;
};

export function SearchFilterForm({ filters, options, onApply }: SearchFilterFormProps) {
  const [draft, setDraft] = useState(filters);
  const [minimum, setMinimum] = useState(filters.minimum ? String(filters.minimum) : "");
  const [error, setError] = useState<string>();
  const update = (change: Partial<SearchFilters>) => setDraft({ ...draft, ...change });

  const apply = () => {
    const amount = minimum.trim() ? parseDecimal(minimum, 0) : 0;
    if (amount === null) setError(messages.badMinimum);
    else onApply({ ...draft, minimum: amount || null });
  };

  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-lg"
      action={{ title: messages.show, onPress: apply }}
      secondaryAction={{ title: messages.clear, onPress: () => onApply(NO_FILTERS) }}
    >
      <ExpenseHeading title={messages.filterTitle} accent={messages.titleAccent} />
      {options.hasFailed && <Notice message={messages.optionsFailed} />}
      <SelectField
        label={messages.month}
        anyLabel={messages.anyMonth}
        options={options.months.map((month) => ({ id: month, label: monthLabel(month) }))}
        value={draft.month}
        onChange={(month) => update({ month })}
      />
      <SelectField
        label={messages.category}
        anyLabel={messages.anyCategory}
        options={CATEGORY_OPTIONS}
        value={draft.category}
        onChange={(category) => update({ category })}
      />
      <SelectField
        label={messages.group}
        anyLabel={messages.anyGroup}
        options={[...toOptions(options.groups), { id: DIRECT, label: messages.direct }]}
        value={draft.group}
        onChange={(group) => update({ group })}
      />
      <SelectField
        label={messages.payer}
        anyLabel={messages.anyone}
        options={toOptions(options.people)}
        value={draft.payer}
        onChange={(payer) => update({ payer })}
      />
      {options.currencies.length > 1 && (
        <SelectField
          label={messages.currency}
          anyLabel={messages.anyCurrency}
          options={options.currencies.map((code) => ({
            id: code,
            label: code + " · " + CURRENCIES[code].name,
          }))}
          value={draft.currency}
          onChange={(currency) => update({ currency })}
        />
      )}
      <FieldLabel
        className="-mb-space-sm"
        label={messages.minimum}
        hint={options.currencies.length > 1 ? messages.minimumHint : undefined}
      />
      <Input
        accessibilityLabel={messages.minimum}
        keyboardType="number-pad"
        placeholder="0"
        value={minimum}
        onChangeText={(text) => {
          setMinimum(text);
          setError(undefined);
        }}
      />
      {error && <Notice message={error} />}
    </FormScreen>
  );
}
