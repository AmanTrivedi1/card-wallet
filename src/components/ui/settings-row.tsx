import { cn } from "@/utils/cn";
import { useTheme } from "@/theme/use-theme";
import { ChevronRight } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

export type SettingsRowProps = {
  label: string;
  value?: string;
  onPress?: () => void;
  hasDivider?: boolean;
};

export function SettingsRow({ label, value, onPress, hasDivider = false }: SettingsRowProps) {
  const { colors } = useTheme();
  const content = (
    <>
      <Text className="min-w-0 flex-1 font-body text-md text-foreground">{label}</Text>
      {value ? <Text className="font-body text-sm text-muted-foreground">{value}</Text> : null}
      {onPress ? <ChevronRight color={colors.mutedForeground} size={18} strokeWidth={2} /> : null}
    </>
  );
  const className = cn(
    "min-h-row flex-row items-center gap-space-sm px-space-lg",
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
