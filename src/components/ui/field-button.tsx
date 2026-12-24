import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Keyboard, Pressable, Text } from "react-native";
import { ChevronDown, type LucideIcon } from "lucide-react-native";

export type FieldButtonProps = {
  label: string;
  value?: string;
  icon?: LucideIcon;
  hasArrow?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function FieldButton({
  label,
  value,
  icon: Icon,
  hasArrow = false,
  disabled = false,
  onPress,
}: FieldButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityState={{ disabled }}
      disabled={disabled}
      className="min-h-input flex-row items-center gap-space-sm rounded-md border border-border bg-card px-space-md py-space-2xs active:opacity-70"
      onPress={() => {
        Keyboard.dismiss();
        onPress();
      }}
    >
      {Icon && <Icon color={colors.accent} size={ICON_SIZE.lg} />}
      <Text numberOfLines={1} className="flex-1 type-value text-foreground">
        {value}
      </Text>
      {hasArrow && <ChevronDown color={colors.mutedForeground} size={ICON_SIZE.md} />}
    </Pressable>
  );
}
