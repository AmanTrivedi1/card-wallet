import { cn } from "@/utils/cn";
import { useState } from "react";
import { View } from "react-native";
import { FieldLabel } from "./field-label";
import { SelectSheet } from "./select-sheet";
import { FieldButton } from "./field-button";
import type { LucideIcon } from "lucide-react-native";

const ANY_ID = "";

export type SelectFieldProps<T extends string> = {
  label: string;
  anyLabel?: string;
  options: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (value: T | null) => void;
  icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
};

export function SelectField<T extends string>({
  label,
  anyLabel,
  options,
  value,
  onChange,
  icon,
  disabled,
  className,
}: SelectFieldProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const find = (id: string | null) => options.find((option) => option.id === id);
  const selected = find(value)?.label ?? anyLabel;

  return (
    <View className={cn("gap-space-xs", className)}>
      <FieldLabel label={label} />
      <FieldButton
        hasArrow
        icon={icon}
        label={label}
        value={selected}
        disabled={disabled}
        onPress={() => setIsOpen(true)}
      />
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
