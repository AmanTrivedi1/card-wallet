import { Text, View } from "react-native";
import { AccentText } from "./accent-text";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";

export type StatusBadgeProps = {
  icon: LucideIcon;
  title?: string;
  accent?: string;
  message: string;
};

/** Shows the outcome of an action, such as saved or removed. */
export function StatusBadge({ icon: Icon, title, accent, message }: StatusBadgeProps) {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-space-sm py-space-md">
      <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
        <Icon color={colors.accent} size={ICON_SIZE.status} strokeWidth={ICON_STROKE.line} />
      </View>
      {title ? (
        <Text accessibilityRole="header" className="text-center type-title-lg text-foreground">
          {title}
          {accent ? <AccentText>{accent}</AccentText> : null}
        </Text>
      ) : null}
      <Text className="text-center type-description text-muted-foreground">{message}</Text>
    </View>
  );
}
