import type { PropsWithChildren } from "react";
import { View } from "react-native";
import { cn } from "@/lib/utils";

export type ScreenActionsProps = PropsWithChildren<{
  className?: string;
}>;

/** Pins a screen's main actions to the bottom of a FormScreen. */
export function ScreenActions({ children, className }: ScreenActionsProps) {
  return <View className={cn("flex-1 justify-end gap-7 pt-10 pb-3", className)}>{children}</View>;
}
