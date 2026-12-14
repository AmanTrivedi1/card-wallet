import { Check } from "lucide-react-native";
import { View } from "react-native";
import { COLORS } from "@/theme/colors";

export function SuccessMark() {
  return (
    <View className="size-80 items-center justify-center rounded-full border border-success/10">
      <View className="absolute size-56 rounded-full border border-success/20" />
      <View className="size-30 items-center justify-center rounded-full border border-success/40 bg-card-jade">
        <Check color={COLORS.success} size={52} strokeWidth={2} />
      </View>
    </View>
  );
}
