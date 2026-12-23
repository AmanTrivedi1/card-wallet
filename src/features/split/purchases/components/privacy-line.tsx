import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";

export type PrivacyLineProps = { icon: LucideIcon; message: string };

export function PrivacyLine({ icon: Icon, message }: PrivacyLineProps) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-space-sm rounded-lg bg-accent/10 p-space-md">
      <Icon color={colors.accent} size={ICON_SIZE.md} strokeWidth={ICON_STROKE.line} />
      <Text className="flex-1 type-description text-foreground">{message}</Text>
    </View>
  );
}
