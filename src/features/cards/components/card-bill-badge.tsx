import { cn } from "@/utils/cn";
import { Text, View } from "react-native";

export type CardBillBadgeProps = { label: string; isOnPicture?: boolean };

export function CardBillBadge({ label, isOnPicture = false }: CardBillBadgeProps) {
  return (
    <View
      className={cn(
        "rounded-full px-space-sm py-space-xs",
        isOnPicture ? "bg-card" : "bg-destructive/15",
      )}
    >
      <Text className="type-caption-strong text-destructive">{label}</Text>
    </View>
  );
}
