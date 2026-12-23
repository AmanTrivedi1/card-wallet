import { cn } from "@/utils/cn";
import { Pressable, Text, View } from "react-native";

export type SegmentedControlProps<T extends string> = {
  segments: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <View
      accessibilityRole="tablist"
      className={cn("flex-row rounded-xl border border-border bg-card p-space-2xs", className)}
    >
      {segments.map((segment) => {
        const isSelected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(segment.value)}
            className={cn(
              "min-h-11 flex-1 items-center justify-center rounded-lg active:opacity-70",
              isSelected && "bg-foreground",
            )}
          >
            <Text
              className={cn(
                "font-body-semibold text-xs tracking-label uppercase",
                isSelected ? "text-background" : "text-muted-foreground",
              )}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
