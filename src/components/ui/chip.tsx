import { cn } from "@/utils/cn";
import { Pressable, Text } from "react-native";

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  className?: string;
};

export function Chip({ label, selected = false, onPress, className }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={cn(
        "h-touch flex-row items-center justify-center rounded-lg border px-space-sm active:opacity-70",
        selected ? "border-accent bg-accent" : "border-border bg-card",
        className,
      )}
    >
      <Text
        className={cn(
          "font-body-medium text-sm",
          selected ? "font-body-semibold text-accent-foreground" : "text-muted-foreground",
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}
