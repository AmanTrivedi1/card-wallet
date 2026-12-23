import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { BREAKDOWN_MESSAGES } from "@/features/analytics/analytics.messages";

export type BreakdownRowProps = {
  label: string;
  amount: string;
  share: number | null;
  color?: string;
  detail?: string;
  onPress?: () => void;
  hasDivider: boolean;
};

export function BreakdownRow({
  label,
  amount,
  share,
  color,
  detail,
  onPress,
  hasDivider,
}: BreakdownRowProps) {
  const { colors } = useTheme();
  const percent = share === null ? null : BREAKDOWN_MESSAGES.share(Math.round(share * 100));
  const className = cn(
    "min-h-row flex-row items-center gap-space-sm px-space-md py-space-sm",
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
