import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text } from "react-native";
import { ChevronDown } from "lucide-react-native";

export type PeriodButtonProps = {
  label: string;
  accessibilityHint: string;
  onPress: () => void;
  isOutlined?: boolean;
  className?: string;
};

export function PeriodButton({
  label,
  accessibilityHint,
  onPress,
  isOutlined = false,
  className,
}: PeriodButtonProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      hitSlop={6}
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-space-xs active:opacity-70",
        isOutlined && "min-h-11 rounded-xl border border-border bg-card px-card",
        className,
      )}
    >
      <Text
        numberOfLines={1}
        className={cn(
          isOutlined
            ? "flex-shrink type-body text-foreground"
            : "type-caption text-muted-foreground",
        )}
      >
        {label}
      </Text>
      <ChevronDown color={colors.mutedForeground} size={ICON_SIZE.sm} />
    </Pressable>
  );
}
