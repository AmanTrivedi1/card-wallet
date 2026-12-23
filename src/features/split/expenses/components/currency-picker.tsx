import { useState } from "react";
import { Text, View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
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
      <ScreenHeader back="/split" title={messages.select} accent={messages.currency} />
      <FieldLabel label={messages.searchCurrencies} />
      <Input
        accessibilityLabel={messages.searchCurrencies}
        autoCorrect={false}
        value={search}
        onChangeText={setSearch}
      />
      {codes.length ? (
        <View className="rounded-xl border border-border bg-card px-card">
          {codes.map((code) => (
            <ExpenseRow
              key={code}
              title={code + " · " + CURRENCIES[code].name}
              selected={selected === code}
              onPress={() => setSelected(code)}
            />
          ))}
        </View>
      ) : (
        <Text className="type-description text-muted-foreground">{messages.noCurrency}</Text>
      )}
    </FormScreen>
  );
}
