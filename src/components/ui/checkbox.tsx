import { Check } from "lucide-react-native";
import type { PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";
import { COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";

export type CheckboxProps = PropsWithChildren<{
  checked: boolean;
  onPress: () => void;
  className?: string;
}>;

export function Checkbox({ checked, onPress, children, className }: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      className={cn("flex-row items-start gap-3", className)}
    >
      <View
        className={cn(
          "size-5 items-center justify-center rounded-xs border",
          checked ? "border-accent bg-accent" : "border-muted-foreground",
        )}
      >
        {checked ? <Check color={COLORS.background} size={18} strokeWidth={3} /> : null}
      </View>
      <Text className="flex-1 font-body text-caption text-muted-foreground">{children}</Text>
    </Pressable>
  );
}
