import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Input } from "@/components/ui/input";
import type { Control } from "react-hook-form";
import { ChevronDown } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { FormField } from "@/components/ui/form-field";
import { CURRENCIES, type Currency } from "@/features/split/shared/currencies";
import type { ExpenseFormValues } from "@/features/split/expenses/expenses.schemas";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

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
            className="min-h-touch min-w-touch flex-row items-center justify-end gap-space-2xs active:opacity-70"
            onPress={onChooseCurrency}
          >
            <ChevronDown color={colors.accent} size={ICON_SIZE.md} />
            <Text className="type-amount text-foreground">{symbol}</Text>
          </Pressable>
          <Input
            {...input}
            accessibilityLabel={messages.amount}
            editable={!disabled}
            keyboardType="decimal-pad"
            placeholder="0"
            className="h-16 max-w-[70%] min-w-16 border-0 bg-background px-space-2xs text-center type-amount"
          />
        </View>
      )}
    </FormField>
  );
}
