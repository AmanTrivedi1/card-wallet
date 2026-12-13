import { Check, Copy } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type CardDetailRowProps = {
  label: string;
  value: string;
  /** Shows a copy button when given. */
  onCopy?: () => void;
  isCopied?: boolean;
  copyLabel?: string;
  /** Wider letter spacing for numbers. */
  isNumeric?: boolean;
  hasDivider?: boolean;
};

/** One labelled line in the card details list, with an optional copy button. */
export function CardDetailRow({
  label,
  value,
  onCopy,
  isCopied = false,
  copyLabel,
  isNumeric = false,
  hasDivider = true,
}: CardDetailRowProps) {
  const Icon = isCopied ? Check : Copy;

  return (
    <View
      className={cn(
        "min-h-16 flex-row items-center gap-3 px-4",
        hasDivider && "border-t border-border",
      )}
    >
      <View className="min-w-0 flex-1 gap-0.5 py-3">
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
            color={isCopied ? COLORS.success : COLORS.mutedForeground}
            size={18}
            strokeWidth={2}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
