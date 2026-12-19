import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { BREAKDOWN_MESSAGES } from "@/features/analytics/analytics.messages";
import { formatPaise } from "@/features/statements/utils/money";
import { useTheme } from "@/theme/use-theme";
import { cn } from "@/utils/cn";

export type BreakdownRowProps = {
  label: string;
  paise: number;
  share: number | null;
  color?: string;
  detail?: string;
  onPress?: () => void;
  hasDivider: boolean;
};

export function BreakdownRow({
  label,
  paise,
  share,
  color,
  detail,
  onPress,
  hasDivider,
}: BreakdownRowProps) {
  const { colors } = useTheme();
  const percent = share === null ? null : BREAKDOWN_MESSAGES.share(Math.round(share * 100));
  const amount = formatPaise(paise);
  const className = cn(
    "min-h-15 flex-row items-center gap-3 px-4 py-3",
    hasDivider && "border-t border-border",
  );
  const content = (
    <>
      {color ? <View className="size-3 rounded-full" style={{ backgroundColor: color }} /> : null}
      <View className="flex-1">
        <Text numberOfLines={1} className="font-body-semibold text-md text-foreground">
          {label}
        </Text>
        {detail ? (
          <Text className="font-body text-caption text-muted-foreground">{detail}</Text>
        ) : null}
      </View>
      {percent ? <Text className="font-body text-sm text-muted-foreground">{percent}</Text> : null}
      <Text className="min-w-24 text-right font-body-semibold text-md text-foreground">
        {amount}
      </Text>
      {onPress ? <ChevronRight color={colors.mutedForeground} size={18} strokeWidth={2} /> : null}
    </>
  );
  const accessibilityLabel = [label, detail, percent, amount].filter(Boolean).join(", ");

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className={cn(className, "active:opacity-70")}
    >
      {content}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={accessibilityLabel} className={className}>
      {content}
    </View>
  );
}
