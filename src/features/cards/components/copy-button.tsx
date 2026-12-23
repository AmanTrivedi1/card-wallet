import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text } from "react-native";
import { Check, Copy } from "lucide-react-native";

type CopyButtonProps = {
  label: string;
  accessibilityLabel: string;
  isCopied: boolean;
  hasDivider: boolean;
  onPress: () => void;
};

export function CopyButton({
  label,
  accessibilityLabel,
  isCopied,
  hasDivider,
  onPress,
}: CopyButtonProps) {
  const { colors } = useTheme();
  const Icon = isCopied ? Check : Copy;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      className={cn(
        "min-h-touch flex-1 flex-row items-center justify-center gap-space-xs active:bg-raised",
        hasDivider && "border-l border-border",
      )}
    >
      <Icon color={isCopied ? colors.success : colors.mutedForeground} size={15} strokeWidth={2} />
      <Text
        className={cn(
          "font-body-medium text-sm",
          isCopied ? "text-success" : "text-muted-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
