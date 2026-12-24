import { cn } from "@/utils/cn";
import { Check } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";

export type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  className?: string;
};

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  className,
}: CheckboxProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      accessibilityHint={description}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      className={cn(
        "flex-row gap-space-md py-space-2xs",
        "active:opacity-70",
        disabled && "opacity-60",
        className,
      )}
    >
      <View
        className={cn(
          "mt-space-3xs size-6 items-center justify-center rounded-md border",
          checked ? "border-primary bg-primary" : "border-border-strong bg-card",
        )}
      >
        {checked ? (
          <Check
            color={colors.primaryForeground}
            size={ICON_SIZE.sm}
            strokeWidth={ICON_STROKE.tick}
          />
        ) : null}
      </View>
      <View className="flex-1 gap-space-3xs">
        <Text className="type-value-lg text-foreground">{label}</Text>
        {description ? (
          <Text className="type-caption text-muted-foreground">{description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}
