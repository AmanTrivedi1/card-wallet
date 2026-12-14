import { Check } from "lucide-react-native";
import { View } from "react-native";
import { useTheme } from "@/theme/use-theme";

export function SuccessMark() {
  const { colors } = useTheme();
  return (
    <View className="size-80 items-center justify-center rounded-full border border-success/10">
      <View className="absolute size-56 rounded-full border border-success/20" />
      <View className="size-30 items-center justify-center rounded-full border border-success/40 bg-success/10">
        <Check color={colors.success} size={52} strokeWidth={2} />
      </View>
    </View>
  );
}
