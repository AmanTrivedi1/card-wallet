import { ICON_SIZE } from "@/theme/icons";
import { useTheme } from "@/theme/use-theme";
import { Pressable, Text, View } from "react-native";
import { ChevronRight, Circle, CircleCheck, type LucideIcon } from "lucide-react-native";

export type ExpenseRowProps = {
  title: string;
  detail?: string;
  icon?: LucideIcon;
  selected?: boolean;
  onPress?: () => void;
};
export function ExpenseRow({ title, detail, icon: Icon, selected, onPress }: ExpenseRowProps) {
  const { colors } = useTheme();
  const Indicator = selected === undefined ? ChevronRight : selected ? CircleCheck : Circle;
  return (
    <Pressable
      disabled={!onPress}
      accessibilityRole={selected !== undefined ? "checkbox" : onPress ? "button" : "text"}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className="min-h-row flex-row items-center gap-space-sm border-b border-border py-space-sm active:opacity-70"
    >
      <View className="size-10 items-center justify-center rounded-lg bg-secondary">
        {Icon ? (
          <Icon size={ICON_SIZE.lg} color={colors.accent} />
        ) : (
          <Text className="type-strong text-accent">{title.slice(0, 1).toUpperCase()}</Text>
        )}
      </View>
      <View className="flex-1">
        <Text className="type-row-title text-foreground">{title}</Text>
        {detail ? <Text className="type-description text-muted-foreground">{detail}</Text> : null}
      </View>
      {onPress && (
        <Indicator color={selected ? colors.accent : colors.foreground} size={ICON_SIZE.lg} />
      )}
    </Pressable>
  );
}
