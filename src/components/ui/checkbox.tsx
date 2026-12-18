import { Check } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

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
        "flex-row gap-3.5 py-1",
        disabled ? "opacity-60" : "active:opacity-70",
        className,
      )}
    >
      <View
        className={cn(
          "mt-0.5 size-6 items-center justify-center rounded-md border",
          checked ? "border-primary bg-primary" : "border-border-strong bg-card",
        )}
      >
        {checked ? <Check color={colors.primaryForeground} size={16} strokeWidth={2.6} /> : null}
      </View>
      <View className="flex-1 gap-0.5">
        <Text className="font-body-medium text-base text-foreground">{label}</Text>
        {description ? (
          <Text className="font-body text-caption text-muted-foreground">{description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}
