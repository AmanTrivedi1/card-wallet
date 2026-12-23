import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { Check, Copy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export type CardDetailRowProps = {
  label: string;
  value: string;
  onCopy?: () => void;
  isCopied?: boolean;
  copyLabel?: string;
  isNumeric?: boolean;
  hasDivider?: boolean;
};

export function CardDetailRow({
  label,
  value,
  onCopy,
  isCopied = false,
  copyLabel,
  isNumeric = false,
  hasDivider = true,
}: CardDetailRowProps) {
  const { colors } = useTheme();
  const Icon = isCopied ? Check : Copy;

  return (
    <View
      className={cn(
        "min-h-row flex-row items-center gap-space-sm px-space-md",
        hasDivider && "border-t border-border",
      )}
    >
      <View className="min-w-0 flex-1 gap-space-3xs py-space-sm">
        <Text className="font-body text-caption text-muted-foreground">{label}</Text>
        <Text
          className={cn("font-body-medium text-base text-foreground", isNumeric && "tracking-card")}
          numberOfLines={1}
          selectable={false}
        >
          {value}
        </Text>
      </View>
      {onCopy ? (
        <Pressable
          accessibilityLabel={copyLabel ?? label}
          accessibilityRole="button"
          onPress={onCopy}
          className="size-11 items-center justify-center rounded-md border border-border active:opacity-70"
        >
          <Icon
            color={isCopied ? colors.success : colors.mutedForeground}
            size={18}
            strokeWidth={2}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
