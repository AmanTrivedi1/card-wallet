import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import { Check, Copy } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";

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
        <Text className="type-caption text-muted-foreground">{label}</Text>
        <Text
          className={cn("type-value-lg text-foreground", isNumeric && "tracking-card")}
          numberOfLines={1}
          selectable={false}
        >
          {value}
        </Text>
      </View>
      {onCopy ? (
        <IconButton
          icon={Icon}
          label={copyLabel ?? label}
          variant="square"
          color={isCopied ? colors.success : colors.mutedForeground}
          onPress={onCopy}
        />
      ) : null}
    </View>
  );
}
