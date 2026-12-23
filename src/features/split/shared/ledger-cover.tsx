import { cn } from "@/utils/cn";
import { Text, View } from "react-native";
import { CoverPicture } from "./cover-picture";
import type { CoverArt } from "./cover-shades";
import { BackButton } from "@/components/ui/back-button";
import type { PropsWithChildren, ReactNode } from "react";

export type LedgerCoverProps = PropsWithChildren<{
  title: string;
  /** Drawn behind the title. Text on top of it must be white. */
  art: CoverArt;
  titleClassName?: string;
  action?: ReactNode;
}>;

export function LedgerCover({ title, art, titleClassName, action, children }: LedgerCoverProps) {
  return (
    <View className="min-h-40 justify-between overflow-hidden bg-card px-space-md pt-space-2xs pb-space-sm">
      <View className="absolute inset-0" pointerEvents="none">
        <CoverPicture art={art} />
        <View className="absolute inset-0 bg-black/20" />
      </View>
      <View className="-mx-space-xs flex-row justify-between">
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
