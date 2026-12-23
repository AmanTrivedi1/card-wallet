import { cn } from "@/utils/cn";
import { useState } from "react";
import { ICON_SIZE } from "@/theme/icons";
import { FieldLabel } from "./field-label";
import { useTheme } from "@/theme/use-theme";
import { SelectSheet } from "./select-sheet";
import { ChevronDown } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

const ANY_ID = "";

export type SelectFieldProps<T extends string> = {
  label: string;
  anyLabel?: string;
  options: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
  className?: string;
};

export function SelectField<T extends string>({
  label,
  anyLabel,
  options,
  value,
  onChange,
  className,
}: SelectFieldProps<T>) {
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const find = (id: string | null) => options.find((option) => option.id === id);
  const selected = find(value)?.label ?? anyLabel;

  return (
    <View className={cn("gap-space-xs", className)}>
      <FieldLabel label={label} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected }}
        className="min-h-input flex-row items-center gap-space-xs rounded-md border border-border bg-card px-space-md active:opacity-70"
        onPress={() => setIsOpen(true)}
      >
        <Text numberOfLines={1} className="flex-1 type-value text-foreground">
          {selected}
        </Text>
        <ChevronDown color={colors.mutedForeground} size={ICON_SIZE.md} />
      </Pressable>
      <SelectSheet
        isOpen={isOpen}
        title={label}
        options={anyLabel ? [{ id: ANY_ID, label: anyLabel }, ...options] : options}
        selectedId={value ?? ANY_ID}
        onSelect={(id) => onChange(find(id)?.id ?? null)}
        onClose={() => setIsOpen(false)}
      />
    </View>
  );
}
