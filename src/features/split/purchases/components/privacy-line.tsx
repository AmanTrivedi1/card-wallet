import { Text, View } from "react-native";
import { useTheme } from "@/theme/use-theme";
import type { LucideIcon } from "lucide-react-native";

export type PrivacyLineProps = { icon: LucideIcon; message: string };

export function PrivacyLine({ icon: Icon, message }: PrivacyLineProps) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-space-sm rounded-lg bg-accent/10 p-space-md">
      <Icon color={colors.accent} size={18} strokeWidth={1.8} />
      <Text className="flex-1 font-body text-sm text-foreground">{message}</Text>
    </View>
  );
}
