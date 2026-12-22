import type { PropsWithChildren, ReactNode } from "react";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { cn } from "@/utils/cn";
import { CoverPicture } from "./cover-picture";
import type { CoverArt } from "./cover-shades";

export type LedgerCoverProps = PropsWithChildren<{
  title: string;
  /** Drawn behind the title. Text on top of it must be white. */
  art: CoverArt;
  /** Keeps a long title clear of the drawing. */
  titleClassName?: string;
  action?: ReactNode;
}>;

/** Top of a group or friend screen. Children go under the title. */
export function LedgerCover({ title, art, titleClassName, action, children }: LedgerCoverProps) {
  return (
    <View className="min-h-40 justify-between overflow-hidden bg-card px-4 pt-1 pb-3">
      <View className="absolute inset-0" pointerEvents="none">
        <CoverPicture art={art} />
        <View className="absolute inset-0 bg-black/20" />
      </View>
      <View className="-mx-2 flex-row justify-between">
        <BackButton fallback="/split" />
        {action}
      </View>
      <View>
        <Text
          accessibilityRole="header"
          className={cn("font-display text-display-md text-white", titleClassName)}
        >
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}
