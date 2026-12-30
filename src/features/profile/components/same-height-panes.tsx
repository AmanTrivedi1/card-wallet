import { cn } from "@/utils/cn";
import { View } from "react-native";
import type { ReactNode } from "react";

type SameHeightPanesProps<T extends string> = {
  active: T;
  panes: { value: T; content: ReactNode }[];
};

export function SameHeightPanes<T extends string>({ active, panes }: SameHeightPanesProps<T>) {
  return (
    <View className="flex-row">
      {panes.map(({ value, content }, index) => {
        const isActive = value === active;
        return (
          <View
            key={value}
            pointerEvents={isActive ? "auto" : "none"}
            accessibilityElementsHidden={!isActive}
            importantForAccessibility={isActive ? "auto" : "no-hide-descendants"}
            className={cn("w-full shrink-0", !isActive && "opacity-0")}
            style={{ marginLeft: index === 0 ? 0 : "-100%" }}
          >
            {content}
          </View>
        );
      })}
    </View>
  );
}
