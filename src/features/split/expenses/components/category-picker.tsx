import { useState } from "react";
import { View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Category } from "@/features/split/expenses/expenses.types";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type CategoryPickerProps = { category: Category; onApply: (category: Category) => void };
export function CategoryPicker({ category, onApply }: CategoryPickerProps) {
  const [selected, setSelected] = useState(category);
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-lg"
      action={{ title: messages.useCategory, onPress: () => onApply(selected) }}
    >
      <ScreenHeader back="/split" title={messages.choose} accent={messages.category} />
      <View className="rounded-xl border border-border bg-card px-card">
        {CATEGORIES.map(({ key, icon }) => (
          <ExpenseRow
            key={key}
            icon={icon}
            title={messages.categories[key]}
            selected={selected === key}
            onPress={() => setSelected(key)}
          />
        ))}
      </View>
    </FormScreen>
  );
}
