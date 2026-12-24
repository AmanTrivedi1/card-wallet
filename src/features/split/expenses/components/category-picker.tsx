import { useState } from "react";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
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
      contentClassName="gap-space-md"
      action={{ title: messages.useCategory, onPress: () => onApply(selected) }}
    >
      <ScreenHeader back="/split" title={messages.choose} accent={messages.category} />
      <Card variant="list">
        {CATEGORIES.map(({ key, icon }) => (
          <ExpenseRow
            key={key}
            icon={icon}
            title={messages.categories[key]}
            selected={selected === key}
            onPress={() => setSelected(key)}
          />
        ))}
      </Card>
    </FormScreen>
  );
}
