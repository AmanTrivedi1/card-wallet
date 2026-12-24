import { cn } from "@/utils/cn";
import { Pressable, Text, View } from "react-native";

const TAB_HIT_SLOP = { top: 5, bottom: 5 };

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
      className={cn(
        "min-h-button flex-row rounded-xl border border-border bg-card p-space-2xs",
        className,
      )}
    >
      {segments.map((segment) => {
        const isSelected = segment.value === value;
        return (
          <Pressable
            key={segment.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(segment.value)}
            hitSlop={TAB_HIT_SLOP}
            className={cn(
              "flex-1 items-center justify-center rounded-lg py-space-2xs active:opacity-70",
              isSelected && "bg-foreground",
            )}
          >
            <Text
              className={cn("type-label", isSelected ? "text-background" : "text-muted-foreground")}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
