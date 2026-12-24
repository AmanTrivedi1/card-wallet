import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text } from "react-native";
import { ChevronDown } from "lucide-react-native";

export type PeriodButtonProps = {
  label: string;
  accessibilityHint: string;
  onPress: () => void;
};

export function PeriodButton({ label, accessibilityHint, onPress }: PeriodButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      hitSlop={6}
      onPress={onPress}
      className="flex-row items-center gap-space-xs active:opacity-70"
    >
      <Text numberOfLines={1} className="type-caption text-muted-foreground">
        {label}
      </Text>
      <ChevronDown color={colors.mutedForeground} size={ICON_SIZE.sm} />
    </Pressable>
  );
}
