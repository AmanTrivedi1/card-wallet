import { cn } from "@/utils/cn";
import { View } from "react-native";
import type { PropsWithChildren } from "react";

export type ScreenActionsProps = PropsWithChildren<{
  className?: string;
}>;

export function ScreenActions({ children, className }: ScreenActionsProps) {
  return (
    <View className={cn("flex-1 justify-end gap-space-2xl pt-space-4xl pb-space-sm", className)}>
      {children}
    </View>
  );
}
