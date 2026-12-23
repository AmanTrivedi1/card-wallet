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
          <Icon size={20} color={colors.accent} />
        ) : (
          <Text className="font-body-semibold text-accent">{title.slice(0, 1).toUpperCase()}</Text>
        )}
      </View>
      <View className="flex-1">
        <Text className="font-body-semibold text-md text-foreground">{title}</Text>
        {detail ? <Text className="font-body text-sm text-muted-foreground">{detail}</Text> : null}
      </View>
      {onPress && <Indicator color={selected ? colors.accent : colors.foreground} size={20} />}
    </Pressable>
  );
}
