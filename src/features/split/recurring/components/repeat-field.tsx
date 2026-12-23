import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Keyboard, Pressable, Text } from "react-native";
import { ChevronDown, Repeat } from "lucide-react-native";
import { SelectSheet } from "@/components/ui/select-sheet";
import type { Frequency } from "@/features/split/expenses/expenses.schemas";
import { FREQUENCIES } from "@/features/split/recurring/recurring.constants";
import { RECURRING_MESSAGES as messages } from "@/features/split/recurring/recurring.messages";

const NEVER = "never";
const OPTIONS = [
  { id: NEVER, label: messages.never },
  ...FREQUENCIES.map((id) => ({ id, label: messages.frequencies[id] })),
];

export type RepeatFieldProps = {
  value: Frequency | null;
  disabled: boolean;
  onChange: (value: Frequency | null) => void;
};

export function RepeatField({ value, disabled, onChange }: RepeatFieldProps) {
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const label = value ? messages.frequencies[value] : messages.never;
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.repeat}
        accessibilityValue={{ text: label }}
        disabled={disabled}
        onPress={() => {
          Keyboard.dismiss();
          setIsOpen(true);
        }}
        className="min-h-input flex-row items-center gap-space-sm rounded-md border border-border bg-card px-space-md py-space-sm active:opacity-70"
      >
        <Repeat color={colors.accent} size={ICON_SIZE.lg} />
        <Text className="flex-1 type-value text-foreground">{label}</Text>
        <ChevronDown color={colors.mutedForeground} size={ICON_SIZE.md} />
      </Pressable>
      <SelectSheet
        isOpen={isOpen}
        title={messages.repeat}
        options={OPTIONS}
        selectedId={value ?? NEVER}
        onSelect={(id) => onChange(FREQUENCIES.find((frequency) => frequency === id) ?? null)}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
