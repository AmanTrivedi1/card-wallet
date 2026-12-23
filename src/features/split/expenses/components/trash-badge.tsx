import { Text, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { AccentText } from "@/components/ui/accent-text";

export type TrashBadgeProps = { title: string; accent: string; hint: string };
export function TrashBadge({ title, accent, hint }: TrashBadgeProps) {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-space-sm py-space-md">
      <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
        <Trash2 color={colors.accent} size={34} strokeWidth={1.8} />
      </View>
      <Text accessibilityRole="header" className="text-center type-title-lg text-foreground">
        {title}
        <AccentText>{accent}</AccentText>
      </Text>
      <Text className="text-center type-description text-muted-foreground">{hint}</Text>
    </View>
  );
}
