import { Trash2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";

export type TrashBadgeProps = { title: string; accent: string; hint: string };
export function TrashBadge({ title, accent, hint }: TrashBadgeProps) {
  const { colors } = useTheme();
  return (
    <View className="items-center gap-3 py-4">
      <View className="size-20 items-center justify-center rounded-full border border-accent bg-accent/10">
        <Trash2 color={colors.accent} size={34} strokeWidth={1.8} />
      </View>
      <Text className="text-center font-display text-display-md text-foreground">
        {title}
        <Text className="font-display-italic text-accent">{accent}</Text>
      </Text>
      <Text className="text-center font-body text-sm text-muted-foreground">{hint}</Text>
    </View>
  );
}
