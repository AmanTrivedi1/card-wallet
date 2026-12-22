import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";

export type ExpenseHeadingProps = { title: string; accent?: string; action?: ReactNode };
export function ExpenseHeading({ title, accent, action }: ExpenseHeadingProps) {
  return (
    <View className="flex-row items-center gap-3">
      <BackButton fallback="/split" />
      <Text
        accessibilityRole="header"
        className="flex-1 font-display text-display-sm tracking-display text-foreground"
      >
        {title}
        {accent && <Text className="font-display-italic text-accent">{accent}</Text>}
      </Text>
      {action}
    </View>
  );
}
