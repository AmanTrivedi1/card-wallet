import { ChevronDown } from "lucide-react-native";
import type { Control } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { ExpenseFormValues } from "@/features/split/expenses/expenses.schemas";
import { CURRENCIES, type Currency } from "@/features/split/shared/currencies";
import { useTheme } from "@/theme/use-theme";

export type AmountFieldProps = {
  control: Control<ExpenseFormValues>;
  currency: Currency;
  disabled: boolean;
  onChooseCurrency: () => void;
};
export function AmountField({ control, currency, disabled, onChooseCurrency }: AmountFieldProps) {
  const { colors } = useTheme();
  const { name, symbol } = CURRENCIES[currency];
  return (
    <FormField control={control} name="amount" label={messages.amount}>
      {(input) => (
        <View className="flex-row items-center justify-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={messages.changeCurrency(name)}
            disabled={disabled}
            className="min-h-12 min-w-12 flex-row items-center justify-end gap-1 active:opacity-70"
            onPress={onChooseCurrency}
          >
            <ChevronDown color={colors.accent} size={18} />
            <Text className="font-display text-display-md text-foreground">{symbol}</Text>
          </Pressable>
          <Input
            {...input}
            accessibilityLabel={messages.amount}
            editable={!disabled}
            keyboardType="decimal-pad"
            placeholder="0"
            className="h-16 max-w-[70%] min-w-16 border-0 bg-background px-1 text-center font-display text-display-md"
          />
        </View>
      )}
    </FormField>
  );
}
