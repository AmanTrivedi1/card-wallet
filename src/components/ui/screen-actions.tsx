import { cn } from "@/utils/cn";
import { View } from "react-native";
import type { PropsWithChildren } from "react";

export type ScreenActionsProps = PropsWithChildren<{
  className?: string;
}>;

export function ScreenActions({ children, className }: ScreenActionsProps) {
  return <View className={cn("flex-1 justify-end gap-7 pt-10 pb-3", className)}>{children}</View>;
}
