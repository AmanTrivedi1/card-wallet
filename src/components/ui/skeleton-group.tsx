import { cn } from "@/utils/cn";
import { View } from "react-native";
import type { PropsWithChildren } from "react";

export type SkeletonGroupProps = PropsWithChildren<{
  /** For a second group on the same screen, so "Loading" is read only once. */
  isSilent?: boolean;
  className?: string;
}>;

/** Runs the one animation for its skeletons, and tells screen readers "Loading" once. */
export function SkeletonGroup({ isSilent = false, className, children }: SkeletonGroupProps) {
  return (
    <View
      accessible={!isSilent}
      accessibilityElementsHidden={isSilent}
      importantForAccessibility={isSilent ? "no-hide-descendants" : "yes"}
      accessibilityLabel="Loading"
      accessibilityLiveRegion={isSilent ? "none" : "polite"}
      accessibilityState={{ busy: true }}
      className={cn("animate-skeleton motion-reduce:animate-none", className)}
    >
      {children}
    </View>
  );
}
