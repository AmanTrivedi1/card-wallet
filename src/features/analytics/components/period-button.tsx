import { ChevronDown } from "lucide-react-native";
import { Pressable, Text } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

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
        "flex-row items-center gap-1.5 active:opacity-70",
        isOutlined && "min-h-11 rounded-xl border border-border bg-card px-4",
        className,
      )}
    >
      <Text
        numberOfLines={1}
        className={cn(
          "font-body",
          isOutlined ? "flex-shrink text-md text-foreground" : "text-caption text-muted-foreground",
        )}
      >
        {label}
      </Text>
      <ChevronDown color={colors.mutedForeground} size={16} strokeWidth={2} />
    </Pressable>
  );
}
