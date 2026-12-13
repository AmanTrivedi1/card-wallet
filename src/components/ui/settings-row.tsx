import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type SettingsRowProps = {
  label: string;
  /** Optional value on the right, e.g. "After 5 min". */
  value?: string;
  /** Makes the row tappable and shows a chevron. */
  onPress?: () => void;
  hasDivider?: boolean;
};

/** One row in a grouped settings list (design 12). */
export function SettingsRow({ label, value, onPress, hasDivider = false }: SettingsRowProps) {
  const content = (
    <>
      <Text className="min-w-0 flex-1 font-body text-md text-foreground">{label}</Text>
      {value ? <Text className="font-body text-sm text-muted-foreground">{value}</Text> : null}
      {onPress ? <ChevronRight color={COLORS.mutedForeground} size={18} strokeWidth={2} /> : null}
    </>
  );
  const className = cn(
    "min-h-15 flex-row items-center gap-3 px-5",
    hasDivider && "border-t border-border",
  );

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={cn(className, "active:bg-raised")}
    >
      {content}
    </Pressable>
  ) : (
    <View className={className}>{content}</View>
  );
}
