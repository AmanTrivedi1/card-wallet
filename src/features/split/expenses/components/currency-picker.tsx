import { useState } from "react";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FormScreen } from "@/components/ui/form-screen";
import { SearchHeader } from "@/components/ui/search-header";
import { searchIllustration } from "@/components/ui/illustrations";
import { CURRENCIES, type Currency } from "@/features/split/shared/currencies";
import { searchCurrencies } from "@/features/split/expenses/utils/search-currencies";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type CurrencyPickerProps = { currency: Currency; onApply: (currency: Currency) => void };
export function CurrencyPicker({ currency, onApply }: CurrencyPickerProps) {
  const [selected, setSelected] = useState(currency);
  const [search, setSearch] = useState("");
  const codes = searchCurrencies(search);
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={{ title: messages.useCurrency, onPress: () => onApply(selected) }}
    >
      <SearchHeader
        back="/split"
        title={messages.select}
        accent={messages.currency}
        placeholder={messages.searchCurrencies}
        search={search}
        onSearch={setSearch}
      />
      {codes.length ? (
        <Card variant="list">
          {codes.map((code) => (
            <ExpenseRow
              key={code}
              title={code + " · " + CURRENCIES[code].name}
              selected={selected === code}
              onPress={() => setSelected(code)}
            />
          ))}
        </Card>
      ) : (
        <EmptyState
          illustration={searchIllustration}
          title={messages.noMatchTitle}
          accent={messages.noMatchAccent}
          description={messages.noCurrency}
        />
      )}
    </FormScreen>
  );
}
