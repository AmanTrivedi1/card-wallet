import { cn } from "@/utils/cn";
import { ICON_SIZE } from "@/theme/icons";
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
      <Text className="min-w-0 flex-1 type-body text-foreground">{label}</Text>
      {value ? <Text className="type-description text-muted-foreground">{value}</Text> : null}
      {onPress ? <ChevronRight color={colors.mutedForeground} size={ICON_SIZE.md} /> : null}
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
